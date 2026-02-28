import React, { useState, useCallback } from 'react'
import LandingPage from './components/LandingPage'
import LoadingScreen from './components/LoadingScreen'
import Dashboard from './components/Dashboard'
import { analyzeRepo, analyzeZip } from './api'

function App() {
    const [screen, setScreen] = useState('landing') // landing | loading | dashboard
    const [result, setResult] = useState(null)
    const [repoName, setRepoName] = useState('')
    const [error, setError] = useState(null)

    const handleAnalyze = useCallback(async (input) => {
        setError(null)

        // Extract repo name for display
        if (input.type === 'url') {
            const match = input.value.match(/github\.com\/([^/]+\/[^/]+)/)
            setRepoName(match ? match[1] : input.value)
        } else {
            setRepoName(input.value.name.replace('.zip', ''))
        }

        setScreen('loading')

        try {
            let data
            if (input.type === 'url') {
                data = await analyzeRepo(input.value)
            } else {
                data = await analyzeZip(input.value)
            }
            setResult(data)
            setScreen('dashboard')
            // Update window title
            document.title = `CodeLens — ${data.repo_name || repoName}`
        } catch (err) {
            const message = err.response?.data?.detail || err.message || 'Analysis failed'
            setError(message)
            setScreen('landing')
        }
    }, [repoName])

    const handleReset = useCallback(() => {
        setScreen('landing')
        setResult(null)
        setRepoName('')
        setError(null)
        document.title = 'CodeLens — Understand Any Codebase'
    }, [])

    return (
        <div className="min-h-screen bg-cl-bg">
            {screen === 'landing' && (
                <div className="animate-fadeIn">
                    <LandingPage onAnalyze={handleAnalyze} error={error} />
                </div>
            )}
            {screen === 'loading' && (
                <div className="animate-fadeIn">
                    <LoadingScreen repoName={repoName} />
                </div>
            )}
            {screen === 'dashboard' && result && (
                <div className="animate-fadeIn">
                    <Dashboard result={result} onReset={handleReset} />
                </div>
            )}
        </div>
    )
}

export default App
