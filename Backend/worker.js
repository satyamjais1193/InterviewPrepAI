// Standalone AI job worker: `npm run worker` (use with RUN_WORKER=false on the API).
const dns = require("node:dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

require("dotenv").config();

const connectToDB = require("./src/config/database");
const { startAiWorker } = require("./src/workers/ai.worker");

connectToDB();
const worker = startAiWorker();

async function shutdown() {
    // Let running jobs finish before exiting
    await worker.close();
    process.exit(0);
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
