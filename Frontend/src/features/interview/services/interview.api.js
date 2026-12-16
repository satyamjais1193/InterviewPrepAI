import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:3000",
    withCredentials: true,
})


/**
 * @description Start generating an interview report in the background. Returns { jobId }.
 */
export const generateInterviewReport = async ({ jobDescription, selfDescription, resumeFile }) => {

    const formData = new FormData()
    formData.append("jobDescription", jobDescription)
    formData.append("selfDescription", selfDescription)
    if (resumeFile) {
        formData.append("resume", resumeFile)
    }

    const response = await api.post("/api/interview/", formData, {
        headers: {
            "Content-Type": "multipart/form-data"
        }
    })

    return response.data

}


/**
 * @description Service to get interview report by interviewId.
 */
export const getInterviewReportById = async (interviewId) => {
    const response = await api.get(`/api/interview/report/${interviewId}`)

    return response.data
}


/**
 * @description Service to get all interview reports of logged in user.
 */
export const getAllInterviewReports = async () => {
    const response = await api.get("/api/interview/")

    return response.data
}


/**
 * @description Start generating a tailored resume pdf in the background. Returns { jobId }.
 */
export const startResumePdfJob = async ({ interviewReportId }) => {
    const response = await api.post(`/api/interview/resume/pdf/${interviewReportId}`)

    return response.data
}


/**
 * @description Status of a background AI job: { state, percent, step, result, error }.
 */
export const getJobStatus = async (jobId) => {
    const response = await api.get(`/api/interview/jobs/${jobId}`)

    return response.data
}


/**
 * @description Download the pdf produced by a finished resume job.
 */
export const downloadJobPdf = async (jobId) => {
    const response = await api.get(`/api/interview/jobs/${jobId}/pdf`, {
        responseType: "blob"
    })

    return response.data
}
