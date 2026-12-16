const mongoose = require("mongoose")

const RETRY_DELAY_MS = 5000

// Mongoose does not retry a failed first connection on its own, so the server
// would keep running but every request would hang. Retry until it connects.
async function connectToDB() {

    try {
        await mongoose.connect(process.env.MONGO_URI)

        console.log("Connected to Database")
    }
    catch (err) {
        console.log("Database connection failed:", err.message)
        console.log(`Retrying in ${RETRY_DELAY_MS / 1000}s...`)
        setTimeout(connectToDB, RETRY_DELAY_MS)
    }
}

module.exports = connectToDB
