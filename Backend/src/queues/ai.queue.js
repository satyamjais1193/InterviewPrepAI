const { Queue } = require("bullmq")
const { redisConnection } = require("../config/redis")

const AI_QUEUE_NAME = "ai-jobs"

const JOB_TYPES = {
    GENERATE_REPORT: "generate-report",
    GENERATE_RESUME_PDF: "generate-resume-pdf",
}

const aiQueue = new Queue(AI_QUEUE_NAME, {
    connection: redisConnection(),
    defaultJobOptions: {
        // Retry Gemini hiccups / rate limits a couple of times with backoff
        attempts: 3,
        backoff: { type: "exponential", delay: 5000 },
        // Keep finished jobs long enough for the frontend to read the result
        removeOnComplete: { age: 60 * 60 },       // 1 hour
        removeOnFail: { age: 24 * 60 * 60 },      // 1 day
    },
})

// Without a listener, ioredis connection errors are printed as unhandled
aiQueue.on("error", (err) => {
    console.log("AI queue Redis error:", err.message)
})

module.exports = { aiQueue, AI_QUEUE_NAME, JOB_TYPES }
