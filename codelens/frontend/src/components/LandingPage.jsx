import React, { useState, useCallback } from 'react'
import { Upload, Github, ArrowRight } from 'lucide-react'

export default function LandingPage({ onAnalyze, error: externalError }) {
    const [mode, setMode] = useState('url') // 'url' or 'zip'
    const [url, setUrl] = useState('')
    const [file, setFile] = useState(null)
    const [error, setError] = useState(externalError || '')
    const [dragOver, setDragOver] = useState(false)

    const handleSubmit = () => {
        setError('')
        if (mode === 'url') {
            if (!url.trim()) {
                setError('Please enter a GitHub repository URL.')
                return
            }
            if (!url.match(/^https?:\/\/github\.com\/[\w\-\.]+\/[\w\-\.]+/)) {
                setError('Please enter a valid GitHub URL (e.g. https://github.com/org/repo)')
                return
            }
            onAnalyze({ type: 'url', value: url.trim() })
        } else {
            if (!file) {
                setError('Please select a ZIP file.')
                return
            }
            onAnalyze({ type: 'zip', value: file })
        }
    }

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') handleSubmit()
    }

    const handleDrop = useCallback((e) => {
        e.preventDefault()
        setDragOver(false)
        const dropped = e.dataTransfer.files[0]
        if (dropped && dropped.name.endsWith('.zip')) {
            setFile(dropped)
        } else {
            setError('Please drop a .zip file')
        }
    }, [])

    const handleDragOver = useCallback((e) => {
        e.preventDefault()
        setDragOver(true)
    }, [])

    const handleDragLeave = useCallback(() => {
        setDragOver(false)
    }, [])

    return (
        <div className="min-h-screen bg-cl-bg flex items-center justify-center px-4">
            <div className="w-full max-w-xl text-center">
                {/* Logo */}
                <div className="mb-2">
                    <h1 className="text-5xl font-mono font-bold text-cl-text tracking-tight">
                        🔭 CodeLens
                    </h1>
                </div>

                {/* Tagline */}
                <p className="text-cl-text-secondary text-lg mb-10">
                    Understand any codebase — module by module, function by function
                </p>

                {/* Toggle: GitHub URL / Upload ZIP */}
                <div className="flex justify-center mb-6">
                    <div className="inline-flex bg-cl-surface border border-cl-border rounded-lg p-1">
                        <button
                            onClick={() => setMode('url')}
                            className={`px-5 py-2 rounded-md text-sm font-medium transition-all duration-200 flex items-center gap-2 ${mode === 'url'
                                ? 'bg-cl-blue text-white shadow-lg shadow-cl-blue/20'
                                : 'text-cl-text-secondary hover:text-cl-text'
                                }`}
                        >
                            <Github size={16} />
                            GitHub URL
                        </button>
                        <button
                            onClick={() => setMode('zip')}
                            className={`px-5 py-2 rounded-md text-sm font-medium transition-all duration-200 flex items-center gap-2 ${mode === 'zip'
                                ? 'bg-cl-blue text-white shadow-lg shadow-cl-blue/20'
                                : 'text-cl-text-secondary hover:text-cl-text'
                                }`}
                        >
                            <Upload size={16} />
                            Upload ZIP
                        </button>
                    </div>
                </div>

                {/* Input Area */}
                <div className="mb-4">
                    {mode === 'url' ? (
                        <input
                            type="text"
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder="https://github.com/org/repo"
                            className="w-full px-4 py-3 bg-cl-surface border border-cl-border rounded-lg text-cl-text
                         placeholder-cl-text-secondary font-mono text-sm
                         focus:outline-none focus:border-cl-blue focus:ring-1 focus:ring-cl-blue/30
                         transition-all duration-200"
                        />
                    ) : (
                        <div
                            onDrop={handleDrop}
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onClick={() => document.getElementById('zip-input').click()}
                            className={`w-full py-8 border-2 border-dashed rounded-lg cursor-pointer
                         transition-all duration-200 flex flex-col items-center gap-2
                         ${dragOver
                                    ? 'border-cl-blue bg-cl-blue/10'
                                    : 'border-cl-border bg-cl-surface hover:border-cl-text-secondary'
                                }`}
                        >
                            <Upload size={24} className="text-cl-text-secondary" />
                            <p className="text-cl-text-secondary text-sm">
                                {file ? (
                                    <span className="text-cl-text font-medium">{file.name}</span>
                                ) : (
                                    'Drop ZIP file here or click to browse'
                                )}
                            </p>
                            <input
                                id="zip-input"
                                type="file"
                                accept=".zip"
                                className="hidden"
                                onChange={(e) => setFile(e.target.files[0])}
                            />
                        </div>
                    )}
                </div>

                {/* Error Message */}
                {error && (
                    <p className="text-red-400 text-sm mb-3 animate-pulse">{error}</p>
                )}

                {/* Analyze Button */}
                <button
                    onClick={handleSubmit}
                    className="w-full py-3 bg-cl-blue text-white font-semibold rounded-lg
                     hover:bg-blue-500 active:scale-[0.98]
                     transition-all duration-200 flex items-center justify-center gap-2
                     shadow-lg shadow-cl-blue/20"
                >
                    Analyze Codebase
                    <ArrowRight size={18} />
                </button>

                {/* Language Badges */}
                <div className="mt-8 flex justify-center gap-2 flex-wrap">
                    {['Python', 'JavaScript', 'TypeScript', 'Java', 'Go'].map((lang) => (
                        <span
                            key={lang}
                            className="px-3 py-1 text-xs bg-cl-surface border border-cl-border
                         text-cl-text-secondary rounded-full"
                        >
                            {lang}
                        </span>
                    ))}
                </div>

                {/* Subtle footer */}
                <p className="mt-8 text-cl-text-secondary text-xs opacity-50">
                    Powered by Gemini 2.0 Flash · tree-sitter · Mermaid.js
                </p>
            </div>
        </div>
    )
}
