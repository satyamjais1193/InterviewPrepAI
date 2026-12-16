const express = require("express")
const authMiddleware = require("../middlewares/auth.middleware")
const interviewController = require("../controllers/interview.controller")
const upload = require("../middlewares/file.middleware")

const interviewRouter = express.Router()



/**
 * @route POST /api/interview/
 * @description start generating a new interview report in the background from self description, resume pdf and job description. Returns { jobId } to poll.
 * @access private
 */
interviewRouter.post("/", authMiddleware.authUser, upload.single("resume"), interviewController.generateInterViewReportController)

/**
 * @route GET /api/interview/report/:interviewId
 * @description get interview report by interviewId.
 * @access private
 */
interviewRouter.get("/report/:interviewId", authMiddleware.authUser, interviewController.getInterviewReportByIdController)


/**
 * @route GET /api/interview/
 * @description get all interview reports of logged in user.
 * @access private
 */
interviewRouter.get("/", authMiddleware.authUser, interviewController.getAllInterviewReportsController)


/**
 * @route POST /api/interview/resume/pdf/:interviewReportId
 * @description start generating a tailored resume pdf in the background. Returns { jobId } to poll.
 * @access private
 */
interviewRouter.post("/resume/pdf/:interviewReportId", authMiddleware.authUser, interviewController.generateResumePdfController)



/**
 * @route GET /api/interview/jobs/:jobId
 * @description status of a background AI job (report or resume pdf): state, percent, step, result or error.
 * @access private
 */
interviewRouter.get("/jobs/:jobId", authMiddleware.authUser, interviewController.getJobStatusController)


/**
 * @route GET /api/interview/jobs/:jobId/pdf
 * @description download the pdf produced by a completed resume pdf job.
 * @access private
 */
interviewRouter.get("/jobs/:jobId/pdf", authMiddleware.authUser, interviewController.getJobPdfController)


module.exports = interviewRouter