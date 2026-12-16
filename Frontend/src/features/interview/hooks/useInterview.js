import { getAllInterviewReports, generateInterviewReport, getInterviewReportById, startResumePdfJob, getJobStatus, downloadJobPdf } from "../services/interview.api"

const POLL_INTERVAL_MS = 2000
const POLL_TIMEOUT_MS = 5 * 60 * 1000

const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms))

/**
 * Poll a background job until it completes or fails.
 * Calls onUpdate with every status so the loader can show real progress.
 */
async function pollJob(jobId, onUpdate) {
    const startedAt = Date.now()

    while (Date.now() - startedAt < POLL_TIMEOUT_MS) {
        const status = await getJobStatus(jobId)
        onUpdate(status)

        if (status.state === "completed") return status.result
        if (status.state === "failed") throw new Error(status.error || "The job failed.")

        await wait(POLL_INTERVAL_MS)
    }

    throw new Error("This is taking longer than expected. Please try again.")
}

// Turn a job status into what the loader shows
function toProgress(kind, status) {
    const retrying = status.state === "delayed" || (status.attemptsMade > 0 && status.state !== "completed")
    let step = status.step
    if (status.state === "waiting") step = "Waiting in the queue"
    if (retrying) step = `Hit a snag, retrying (attempt ${status.attemptsMade + 1} of ${status.maxAttempts})`
    return { kind, percent: status.percent || 0, step }
}
import { useContext, useEffect } from "react"
import { InterviewContext } from "../interview.context"
import { useParams } from "react-router"


export const useInterview = () => {

    const context = useContext(InterviewContext)
    const { interviewId } = useParams()

    if (!context) {
        throw new Error("useInterview must be used within an InterviewProvider")
    }

    const { loading, setLoading, report, setReport, reports, setReports, jobProgress, setJobProgress } = context


    const generateReport = async ({ jobDescription, selfDescription, resumeFile }) => {
        setLoading(true)
        let response = null

        try {
            setJobProgress({ kind: "report", percent: 0, step: "Uploading your details" })

            response = await generateInterviewReport({
                jobDescription,
                selfDescription,
                resumeFile
            })

            const result = await pollJob(response.jobId, (status) => {
                setJobProgress(toProgress("report", status))
            })

            return { _id: result.interviewReportId }

        } catch (error) {
            console.error(
                "Generate report failed:",
                error.response?.data || error.message
            )
            throw error

        } finally {
            setLoading(false)
            setJobProgress(null)
        }
    }


    const getReportById = async (interviewId) => {
        setLoading(true)
        let response = null
        try {
            response = await getInterviewReportById(interviewId)
            setReport(response.interviewReport)
        } catch (error) {
            console.log(error)
        } finally {
            setLoading(false)
        }
        return response.interviewReport
    }

    const getReports = async () => {
        setLoading(true)
        let response = null
        try {
            response = await getAllInterviewReports()
            setReports(response.interviewReports)
        } catch (error) {
            console.log(error)
        } finally {
            setLoading(false)
        }

        return response.interviewReports
    }

    const getResumePdf = async (interviewReportId) => {
        setJobProgress({ kind: "pdf", percent: 0, step: "Starting" })
        try {
            const { jobId } = await startResumePdfJob({ interviewReportId })

            await pollJob(jobId, (status) => {
                setJobProgress(toProgress("pdf", status))
            })

            const pdf = await downloadJobPdf(jobId)
            const url = window.URL.createObjectURL(new Blob([ pdf ], { type: "application/pdf" }))
            const link = document.createElement("a")
            link.href = url
            link.setAttribute("download", `resume_${interviewReportId}.pdf`)
            document.body.appendChild(link)
            link.click()
            link.remove()
            window.URL.revokeObjectURL(url)
        }
        catch (error) {
            console.log(error)
            alert(error.response?.data?.message || error.message || "Failed to create the resume PDF.")
        } finally {
            setJobProgress(null)
        }
    }

    useEffect(() => {
        if (interviewId) {
            getReportById(interviewId)
        } else {
            getReports()
        }
    }, [ interviewId ])

    return { loading, report, reports, jobProgress, generateReport, getReportById, getReports, getResumePdf }

}