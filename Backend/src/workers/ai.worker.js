const { Worker, UnrecoverableError } = require("bullmq")
const { redisConnection } = require("../config/redis")
const { AI_QUEUE_NAME, JOB_TYPES } = require("../queues/ai.queue")
const { generateInterviewReport, generateResumePdf } = require("../services/ai.service")
const interviewReportModel = require("../models/interviewReport.model")

// How many AI jobs run at once. Each PDF job launches a Chrome instance,
// so keep this small on small servers.
const CONCURRENCY = Number(process.env.AI_WORKER_CONCURRENCY || 2)

// 4xx errors from Gemini (bad input, bad key) won't fix themselves:
// fail at once instead of retrying. 429 (rate limit) is worth retrying.
function toJobError(error) {
    const status = Number(error.status || error.statusCode)
    if (status >= 400 && status < 500 && status !== 429) {
        return new UnrecoverableError(error.message)
    }
    return error
}

async function processGenerateReport(job) {
    const { userId, resume, selfDescription, jobDescription } = job.data

    await job.updateProgress({ percent: 15, step: "Analyzing your profile against the job" })

    const reportByAi = await generateInterviewReport({ resume, selfDescription, jobDescription })

    await job.updateProgress({ percent: 85, step: "Saving your interview plan" })

    const interviewReport = await interviewReportModel.create({
        user: userId,
        resume,
        selfDescription,
        jobDescription,
        ...reportByAi
    })

    await job.updateProgress({ percent: 100, step: "Done" })

    return { interviewReportId: interviewReport._id.toString() }
}

async function processGenerateResumePdf(job) {
    const { interviewReportId, userId } = job.data

    const interviewReport = await interviewReportModel.findOne({ _id: interviewReportId, user: userId })
    if (!interviewReport) {
        throw new UnrecoverableError("Interview report not found.")
    }

    const { resume, jobDescription, selfDescription } = interviewReport

    const pdfBuffer = await generateResumePdf({
        resume,
        jobDescription,
        selfDescription,
        onStep: (percent, step) => job.updateProgress({ percent, step })
    })

    await job.updateProgress({ percent: 100, step: "Done" })

    // Stored on the finished job in Redis (removed after 1 hour), then
    // downloaded once through GET /api/interview/jobs/:jobId/pdf
    return { pdfBase64: Buffer.from(pdfBuffer).toString("base64") }
}

function startAiWorker() {
    const worker = new Worker(
        AI_QUEUE_NAME,
        async (job) => {
            try {
                switch (job.name) {
                    case JOB_TYPES.GENERATE_REPORT:
                        return await processGenerateReport(job)
                    case JOB_TYPES.GENERATE_RESUME_PDF:
                        return await processGenerateResumePdf(job)
                    default:
                        throw new UnrecoverableError(`Unknown job type: ${job.name}`)
                }
            } catch (error) {
                throw toJobError(error)
            }
        },
        { connection: redisConnection({ forWorker: true }), concurrency: CONCURRENCY }
    )

    worker.on("ready", () => console.log(`AI worker ready (concurrency ${CONCURRENCY})`))
    worker.on("failed", (job, err) => {
        console.log(`AI job ${job?.id} (${job?.name}) failed, attempt ${job?.attemptsMade}:`, err.message)
    })
    worker.on("error", (err) => console.log("AI worker error:", err.message))

    return worker
}

module.exports = { startAiWorker }
