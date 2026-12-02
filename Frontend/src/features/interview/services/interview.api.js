import axios from "axios";

const apiBaseUrl = import.meta.env.VITE_API_URL?.replace(/\/+$/, "")
    || `${window.location.protocol}//${window.location.hostname}:3000`

const api = axios.create({
    baseURL: apiBaseUrl,
    withCredentials: true,
    timeout: 300000,
})


/**
 * @description Service to generate interview report based on user self description, resume and job description.
 */
export const generateInterviewReport = async ({ jobDescription, selfDescription, resumeFile, signal }) => {

    const formData = new FormData()
    formData.append("jobDescription", jobDescription)
    formData.append("selfDescription", selfDescription)
    if (resumeFile) {
        formData.append("resume", resumeFile)
    }

    const response = await api.post("/api/interview/", formData, {
        headers: {
            "Content-Type": "multipart/form-data"
        },
        signal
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
 * @description Service to generate resume pdf based on user self description, resume content and job description.
 */
export const generateResumePdf = async ({ interviewReportId }) => {
    try {
        const response = await api.post(`/api/interview/resume/pdf/${interviewReportId}`, null, {
            responseType: "blob"
        })

        return response.data
    } catch (error) {
        const responseData = error.response?.data
        if (responseData instanceof Blob) {
            const body = await responseData.text()
            try {
                const details = JSON.parse(body)
                throw new Error(details.message || "Unable to generate resume PDF")
            } catch (parseError) {
                if (parseError instanceof SyntaxError) {
                    throw new Error(body || "Unable to generate resume PDF")
                }
                throw parseError
            }
        }
        throw error
    }
}