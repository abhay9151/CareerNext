const { GoogleGenAI } = require("@google/genai")
const { z } = require("zod")
const { zodToJsonSchema } = require("zod-to-json-schema")
const path = require("node:path")

process.env.PUPPETEER_CACHE_DIR ||= path.resolve(__dirname, "../../node_modules/.cache/puppeteer")
const puppeteer = require("puppeteer")

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY || process.env.GOOGLE_GENAI_API_KEY
})

function getProviderStatus(error) {
    const status = Number(error.status || error.statusCode || error.code)
    if (Number.isInteger(status)) {
        return status
    }

    try {
        const details = JSON.parse(error.message)
        return Number(details.error?.code || details.error?.status)
    } catch {
        return undefined
    }
}

async function generateContent(contents, config) {
    try {
        return await ai.models.generateContent({
            model: "gemini-3.6-flash",
            contents,
            config
        })
    } catch (error) {
        const status = getProviderStatus(error)
        if (status !== 429 && status !== 503) {
            throw error
        }

        try {
            return await ai.models.generateContent({
                model: "gemini-3.5-flash-lite",
                contents,
                config
            })
        } catch (fallbackError) {
            const fallbackStatus = getProviderStatus(fallbackError)
            if (fallbackStatus === 429 || fallbackStatus === 503) {
                const unavailable = new Error(
                    "The AI service is temporarily busy. Please try again in a minute."
                )
                unavailable.statusCode = fallbackStatus
                throw unavailable
            }
            throw fallbackError
        }
    }
}


const questionSchema = z.object({
    question: z.string().describe("An interview question"),
    intention: z.string().describe("What the interviewer is assessing"),
    answer: z.string().describe("Concise, actionable guidance for answering")
})

const questionSupplementSchema = z.object({
    technicalQuestions: z.array(questionSchema),
    behavioralQuestions: z.array(questionSchema)
})

const learningResourceSchema = z.object({
    title: z.string().describe("Name of a free learning resource"),
    provider: z.string().describe("Resource provider"),
    type: z.enum([ "documentation", "youtube", "course" ]),
    url: z.string().describe("Public HTTPS URL for the resource")
})

const interviewReportSchema = z.object({
    matchScore: z.number().describe("A score between 0 and 100 indicating how well the candidate's profile matches the job describe"),
    gapScore: z.number().describe("Overall missing qualification score from 0 to 100; higher means more or more-important gaps"),
    technicalQuestions: z.array(questionSchema).describe("At least 50 distinct technical interview questions"),
    behavioralQuestions: z.array(questionSchema).describe("At least 50 distinct behavioral interview questions"),
    skillGaps: z.array(z.object({
        skill: z.string().describe("The skill which the candidate is lacking"),
        category: z.enum([ "skill", "keyword", "certification" ]),
        importance: z.number().describe("Importance rank, where 1 is the highest priority"),
        severity: z.enum([ "low", "medium", "high" ]).describe("The severity of this skill gap, i.e. how important is this skill for the job and how much it can impact the candidate's chances"),
        reason: z.string().describe("Why this missing item matters for the target role")
    })).describe("List of skill gaps in the candidate's profile along with their severity"),
    preparationPlan: z.array(z.object({
        day: z.number().describe("The day number in the preparation plan, starting from 1"),
        focus: z.string().describe("The main focus of this day in the preparation plan, e.g. data structures, system design, mock interviews etc."),
        relatedGap: z.string().describe("The specific skill, keyword, or certification gap this step addresses"),
        estimatedDays: z.number().describe("Realistic number of days needed to complete this learning step"),
        tasks: z.array(z.string()).describe("Ordered practical actions for addressing the gap"),
        resources: z.array(learningResourceSchema).describe("Free documentation, YouTube, or course resources with public HTTPS URLs")
    })).describe("A prioritized learning roadmap with a realistic timeline and free resources for each important gap"),
    title: z.string().describe("The title of the job for which the interview report is generated"),
})

function addUniqueQuestions(existing, incoming, limit) {
    if (limit === 0) return []

    const seen = new Set(existing.map(({ question }) => question.trim().toLowerCase()))
    const additions = []

    for (const item of incoming) {
        const key = item.question.trim().toLowerCase()
        if (key && !seen.has(key)) {
            seen.add(key)
            additions.push(item)
            if (additions.length === limit) break
        }
    }

    return additions
}

async function completeQuestionSets(report, { resume, selfDescription, jobDescription }) {
    report.technicalQuestions = addUniqueQuestions([], report.technicalQuestions, Infinity)
    report.behavioralQuestions = addUniqueQuestions([], report.behavioralQuestions, Infinity)

    for (let attempt = 0; attempt < 3; attempt += 1) {
        const missingTechnical = Math.max(0, 50 - report.technicalQuestions.length)
        const missingBehavioral = Math.max(0, 50 - report.behavioralQuestions.length)
        if (!missingTechnical && !missingBehavioral) break

        const prompt = `Complete the interview report question sets for this candidate.
            Resume: ${resume}
            Self description: ${selfDescription}
            Job description: ${jobDescription}
            Generate exactly ${missingTechnical} additional technical questions and exactly ${missingBehavioral} additional behavioral questions.
            Return an empty array for a category that needs zero questions.
            Make every question distinct from the existing questions below and from the other new questions.
            Keep answers concise and actionable (2-3 sentences).
            Existing technical questions: ${JSON.stringify(report.technicalQuestions.map(({ question }) => question))}
            Existing behavioral questions: ${JSON.stringify(report.behavioralQuestions.map(({ question }) => question))}
        `

        const response = await generateContent(prompt, {
            responseMimeType: "application/json",
            responseSchema: zodToJsonSchema(questionSupplementSchema),
            maxOutputTokens: 8192
        })
        const supplement = questionSupplementSchema.parse(JSON.parse(response.text))
        report.technicalQuestions.push(
            ...addUniqueQuestions(report.technicalQuestions, supplement.technicalQuestions, missingTechnical)
        )
        report.behavioralQuestions.push(
            ...addUniqueQuestions(report.behavioralQuestions, supplement.behavioralQuestions, missingBehavioral)
        )
    }

    if (report.technicalQuestions.length < 50 || report.behavioralQuestions.length < 50) {
        throw new Error("The AI could not generate 50 distinct questions in each section. Please try again.")
    }

    for (const step of report.preparationPlan) {
        step.resources = (step.resources || []).filter(resource => {
            try {
                return resource.type &&
                    new URL(resource.url).protocol === "https:"
            } catch {
                return false
            }
        })

        const topic = step.relatedGap || step.focus
        const encodedTopic = encodeURIComponent(topic)
        const resourceTypes = new Set(step.resources.map(resource => resource.type))

        if (!resourceTypes.has("documentation")) {
            step.resources.push({
                title: `Find official documentation for ${topic}`,
                provider: "Web search",
                type: "documentation",
                url: `https://www.google.com/search?q=${encodeURIComponent(`${topic} official documentation`)}`
            })
        }
        if (!resourceTypes.has("youtube")) {
            step.resources.push({
                title: `Free video lessons for ${topic}`,
                provider: "YouTube",
                type: "youtube",
                url: `https://www.youtube.com/results?search_query=${encodedTopic}+tutorial`
            })
        }
        if (!resourceTypes.has("course")) {
            step.resources.push({
                title: `Search free courses for ${topic}`,
                provider: "freeCodeCamp",
                type: "course",
                url: `https://www.freecodecamp.org/news/search/?query=${encodedTopic}`
            })
        }
    }

    return report
}

async function generateInterviewReport({ resume, selfDescription, jobDescription }) {


    const prompt = `Generate an interview report for a candidate with the following details:
                        Resume: ${resume}
                        Self Description: ${selfDescription}
                        Job Description: ${jobDescription}

                        Include exactly 50 distinct technical questions and exactly 50 distinct behavioral questions.
                        Tailor both sets to the resume and job description. Avoid duplicates and near-duplicates.
                        Keep each answer concise (2-3 sentences) while still giving actionable guidance.

                        Analyze the resume against the role. Set matchScore to a 0-100 percentage representing evidence of required qualifications.
                        Set gapScore to 0-100, where a higher score means more significant missing qualifications.
                        List missing skills, important job-description keywords absent from the resume, and certifications only when the job requires or prefers them and the resume does not show them.
                        Rank every gap by importance with rank 1 as the highest priority; explain why each matters.
                        Create a learning roadmap in that priority order. For each gap, give a realistic estimated number of days, ordered practical tasks, and at least one resource of each type: documentation, YouTube, and a free course.
                        Only provide known public HTTPS resource URLs; do not invent URLs. Do not claim a certification is required unless the job description says so.
`

    const response = await generateContent(prompt, {
            responseMimeType: "application/json",
            responseSchema: zodToJsonSchema(interviewReportSchema),
            maxOutputTokens: 32768,
        })

    const interviewReport = interviewReportSchema.parse(JSON.parse(response.text))
    return completeQuestionSets(interviewReport, { resume, selfDescription, jobDescription })
}



async function generatePdfFromHtml(htmlContent) {
    const browser = await puppeteer.launch({
        headless: "shell",
        args: [
            "--no-sandbox",
            "--disable-setuid-sandbox",
            "--disable-dev-shm-usage"
        ]
    })
    try {
        const page = await browser.newPage()
        await page.setContent(htmlContent, {
            waitUntil: "domcontentloaded",
            timeout: 15000
        })

        const pdf = await page.pdf({
            format: "A4",
            margin: {
                top: "20mm",
                bottom: "20mm",
                left: "15mm",
                right: "15mm"
            }
        })
        return Buffer.from(pdf)
    } finally {
        await browser.close()
    }
}

async function generateResumePdf({ resume, selfDescription, jobDescription }) {

    const resumePdfSchema = z.object({
        html: z.string().describe("The HTML content of the resume which can be converted to PDF using any library like puppeteer")
    })

    const prompt = `Generate resume for a candidate with the following details:
                        Resume: ${resume}
                        Self Description: ${selfDescription}
                        Job Description: ${jobDescription}

                        the response should be a JSON object with a single field "html" which contains the HTML content of the resume which can be converted to PDF using any library like puppeteer.
                        The resume should be tailored for the given job description and should highlight the candidate's strengths and relevant experience. The HTML content should be well-formatted and structured, making it easy to read and visually appealing.
                        The content of resume should be not sound like it's generated by AI and should be as close as possible to a real human-written resume.
                        you can highlight the content using some colors or different font styles but the overall design should be simple and professional.
                        The content should be ATS friendly, i.e. it should be easily parsable by ATS systems without losing important information.
                        The resume should not be so lengthy, it should ideally be 1-2 pages long when converted to PDF. Focus on quality rather than quantity and make sure to include all the relevant information that can increase the candidate's chances of getting an interview call for the given job description.
                    `

    const response = await generateContent(prompt, {
            responseMimeType: "application/json",
            responseSchema: zodToJsonSchema(resumePdfSchema),
        })

    const jsonContent = resumePdfSchema.parse(JSON.parse(response.text))

    const pdfBuffer = await generatePdfFromHtml(jsonContent.html)

    return pdfBuffer

}

module.exports = { generateInterviewReport, generateResumePdf }