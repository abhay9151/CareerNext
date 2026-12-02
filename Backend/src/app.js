
const express = require("express")
const cookieParser = require("cookie-parser")
const cors = require("cors")
const multer = require("multer")

const app = express()

const allowedOrigins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://careernext-frontend.onrender.com",
    ...(process.env.FRONTEND_URL || "")
        .split(",")
        .map(origin => origin.trim())
        .filter(Boolean)
]

app.use(cors({
    origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true)
        }

        callback(new Error("Origin is not allowed by CORS"))
    },
    credentials: true
}))

app.use(express.json())
app.use(cookieParser())

/* Require all the routes here */
const authRouter = require("./routes/auth.routes")
const interviewRouter = require("./routes/interview.routes")

/* Using all the routes here */
app.get("/", (req, res) => {
    res.send("CareerNext AI Backend is Running Successfully!")
})

app.use("/api/auth", authRouter)
app.use("/api/interview", interviewRouter)

app.use((error, req, res, next) => {
    if (error?.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
            message: "Resume file must be 5 MB or smaller"
        })
    }

    if (
        error instanceof multer.MulterError ||
        error?.message === "Only PDF resume files are supported"
    ) {
        return res.status(400).json({ message: error.message })
    }

    console.error(error)

    res.status(error.statusCode || 500).json({
        message: error.message || "Internal server error"
    })
})

module.exports = app
