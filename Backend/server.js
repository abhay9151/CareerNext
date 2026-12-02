require("dotenv").config()
const connectToDB = require("./src/config/database")

const requiredVariables = [
    "MONGO_URI",
    "JWT_SECRET",
    "CLIENT_URL"
]

const missingVariables = requiredVariables.filter(name => !process.env[name]?.trim())
if (!process.env.GEMINI_API_KEY?.trim() && !process.env.GOOGLE_GENAI_API_KEY?.trim()) {
    missingVariables.push("GEMINI_API_KEY")
}

if (missingVariables.length > 0) {
    for (const name of missingVariables) {
        console.error(`Missing required environment variable: ${name}`)
    }
    process.exit(1)
}

try {
    const clientOrigin = new URL(process.env.CLIENT_URL)
    if (clientOrigin.origin !== process.env.CLIENT_URL) {
        throw new Error()
    }
} catch {
    console.error("CLIENT_URL must be an exact origin without a trailing slash")
    process.exit(1)
}

async function startServer() {
    try {
        await connectToDB()

        const app = require("./src/app")
        const port = process.env.PORT || 3000

        app.listen(port, () => {
            console.log(`Server is running on port ${port}`)
        })
    } catch (error) {
        console.error("Server startup failed:", error)
        process.exit(1)
    }
}

startServer()