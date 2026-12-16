
const dns = require("node:dns");

// Use Google DNS for MongoDB SRV record lookup
dns.setServers(["8.8.8.8", "8.8.4.4"]);

require("dotenv").config();

const app = require("./src/app");
const connectToDB = require("./src/config/database");

connectToDB();

// Run the AI job worker inside the API process by default (simplest setup).
// Set RUN_WORKER=false and run `npm run worker` to run it as its own process.
if (process.env.RUN_WORKER !== "false") {
    const { startAiWorker } = require("./src/workers/ai.worker");
    startAiWorker();
}

// app.listen(3000, () => {
//     console.log("Server is running on port 3000");
// });


// Why? Locally, the backend still uses port 3000. On Render, it uses the port supplied by the hosting service.
// const PORT = process.env.PORT || 3000
const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running on port ${PORT}`);
});


// require("dotenv").config()
// const app = require("./src/app")
// const connectToDB = require("./src/config/database")

// connectToDB()


// app.listen(3000, () => {
//     console.log("Server is running on port 3000")
// })