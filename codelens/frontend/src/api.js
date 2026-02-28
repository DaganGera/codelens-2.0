import axios from 'axios'

const api = axios.create({
    baseURL: '/api',
    timeout: 300000, // 5 minutes — large repos need time to clone + parse
})

/**
 * Analyze a GitHub repository by URL.
 */
export async function analyzeRepo(url) {
    const response = await api.post('/analyze', { url })
    return response.data
}

/**
 * Analyze a codebase from a ZIP file upload.
 */
export async function analyzeZip(file) {
    const formData = new FormData()
    formData.append('file', file)
    const response = await api.post('/analyze/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 300000,
    })
    return response.data
}

/**
 * Send a chat message about the codebase.
 */
export async function sendChat(question, repoMap, history) {
    const response = await api.post('/chat', {
        question,
        repo_map: repoMap,
        history,
    })
    return response.data
}

/**
 * Poll the analysis status for a job.
 */
export async function getStatus(jobId) {
    const response = await api.get(`/status/${jobId}`)
    return response.data
}
