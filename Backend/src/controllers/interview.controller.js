const pdfParse = require("pdf-parse")
const { aiQueue, JOB_TYPES } = require("../queues/ai.queue")
const interviewReportModel = require("../models/interviewReport.model")




/**
 * @description Controller to generate interview report based on user self description, resume and job description.
 */

async function generateInterViewReportController(req, res) {
    try {
        const { selfDescription = "", jobDescription = "" } = req.body

        let resumeContent = { text: "" }

        // Parse resume only when a file is uploaded
        if (req.file) {
            resumeContent = await (
                new pdfParse.PDFParse(
                    Uint8Array.from(req.file.buffer)
                )
            ).getText()
        }

        // Validate user input
        if (!jobDescription.trim()) {
            return res.status(400).json({
                message: "Please enter the job description."
            })
        }

        if (!resumeContent.text.trim() && !selfDescription.trim()) {
            return res.status(400).json({
                message: "Upload a resume or enter your self-description."
            })
        }

        // The slow AI call runs in the background worker; reply right away
        const job = await aiQueue.add(JOB_TYPES.GENERATE_REPORT, {
            userId: req.user.id,
            resume: resumeContent.text,
            selfDescription,
            jobDescription
        })

        return res.status(202).json({
            message: "Interview report generation started.",
            jobId: job.id
        })

    } catch (error) {
        if (isQueueUnavailable(error)) {
            return queueUnavailableResponse(res)
        }

        console.error("Interview report generation failed:", error)

        const statusCode = Number(error.status || error.statusCode)

        return res.status(
            statusCode >= 400 && statusCode < 600 ? statusCode : 500
        ).json({
            message: error.message || "Interview report generation failed."
        })
    }
}


/**
 * @description Controller to get interview report by interviewId.
 */
async function getInterviewReportByIdController(req, res) {

    const { interviewId } = req.params

    const interviewReport = await interviewReportModel.findOne({ _id: interviewId, user: req.user.id })

    if (!interviewReport) {
        return res.status(404).json({
            message: "Interview report not found."
        })
    }

    res.status(200).json({
        message: "Interview report fetched successfully.",
        interviewReport
    })
}


/** 
 * @description Controller to get all interview reports of logged in user.
 */
async function getAllInterviewReportsController(req, res) {
    const interviewReports = await interviewReportModel.find({ user: req.user.id }).sort({ createdAt: -1 }).select("-resume -selfDescription -jobDescription -__v -technicalQuestions -behavioralQuestions -skillGaps -preparationPlan")

    res.status(200).json({
        message: "Interview reports fetched successfully.",
        interviewReports
    })
}


/**
 * @description Controller to start generating a tailored resume PDF for an interview report.
 */
async function generateResumePdfController(req, res) {
    const { interviewReportId } = req.params

    const interviewReport = await interviewReportModel.exists({ _id: interviewReportId, user: req.user.id })

    if (!interviewReport) {
        return res.status(404).json({
            message: "Interview report not found."
        })
    }

    try {
        const job = await aiQueue.add(JOB_TYPES.GENERATE_RESUME_PDF, {
            userId: req.user.id,
            interviewReportId
        })

        return res.status(202).json({
            message: "Resume PDF generation started.",
            jobId: job.id
        })
    } catch (error) {
        if (isQueueUnavailable(error)) {
            return queueUnavailableResponse(res)
        }
        throw error
    }
}


/**
 * @description Load a queue job, only if it belongs to the logged in user.
 */
async function findUserJob(jobId, userId) {
    const job = await aiQueue.getJob(jobId)
    if (!job || job.data.userId !== userId) {
        return null
    }
    return job
}


/**
 * @description Controller to poll the status of a background AI job.
 */
async function getJobStatusController(req, res) {
    try {
        const job = await findUserJob(req.params.jobId, req.user.id)

        if (!job) {
            return res.status(404).json({ message: "Job not found or expired." })
        }

        // waiting | delayed (retry backoff) | active | completed | failed
        const state = await job.getState()
        const progress = typeof job.progress === "object" ? job.progress : {}

        const body = {
            jobId: job.id,
            type: job.name,
            state,
            percent: progress.percent || 0,
            step: progress.step || null,
            attemptsMade: job.attemptsMade,
            maxAttempts: job.opts.attempts,
        }

        if (state === "completed") {
            if (job.name === JOB_TYPES.GENERATE_REPORT) {
                body.result = { interviewReportId: job.returnvalue.interviewReportId }
            } else {
                // the PDF itself is fetched from /jobs/:jobId/pdf
                body.result = { pdfUrl: `/api/interview/jobs/${job.id}/pdf` }
            }
        }

        if (state === "failed") {
            body.error = job.failedReason || "Job failed."
        }

        return res.status(200).json(body)
    } catch (error) {
        if (isQueueUnavailable(error)) {
            return queueUnavailableResponse(res)
        }
        throw error
    }
}


/**
 * @description Controller to download the PDF produced by a finished resume job.
 */
async function getJobPdfController(req, res) {
    try {
        const job = await findUserJob(req.params.jobId, req.user.id)

        if (!job || job.name !== JOB_TYPES.GENERATE_RESUME_PDF) {
            return res.status(404).json({ message: "Job not found or expired." })
        }

        if (!job.returnvalue?.pdfBase64) {
            return res.status(409).json({ message: "The PDF is not ready yet." })
        }

        res.set({
            "Content-Type": "application/pdf",
            "Content-Disposition": `attachment; filename=resume_${job.data.interviewReportId}.pdf`
        })

        return res.send(Buffer.from(job.returnvalue.pdfBase64, "base64"))
    } catch (error) {
        if (isQueueUnavailable(error)) {
            return queueUnavailableResponse(res)
        }
        throw error
    }
}


// Redis down: the queue client is set to fail fast instead of hanging
function isQueueUnavailable(error) {
    return /Stream isn't writeable|enableOfflineQueue|ECONNREFUSED|Connection is closed|max retries per request/i.test(error?.message || "")
}

function queueUnavailableResponse(res) {
    return res.status(503).json({
        message: "The background job service is unavailable right now. Please try again shortly."
    })
}

module.exports = {
    generateInterViewReportController,
    getInterviewReportByIdController,
    getAllInterviewReportsController,
    generateResumePdfController,
    getJobStatusController,
    getJobPdfController
}
