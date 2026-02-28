import React, { useState, useCallback } from 'react'
import { Upload, Github, ArrowRight, Code2, Zap, Shield, Search } from 'lucide-react'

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

    const handleDragLeave = useCallback((e) => {
        e.preventDefault()
        setDragOver(false)
    }, [])

    return (
        <div className="min-h-screen bg-cl-bg text-cl-text font-sans overflow-hidden relative selection:bg-cl-blue/30">
            {/* Background Effects */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
            <div className="absolute top-[-10%] left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-cl-blue/20 blur-[120px] rounded-full pointer-events-none"></div>

            {/* Header */}
            <header className="relative z-10 flex items-center justify-between px-8 py-5 border-b border-cl-border/50 bg-cl-bg/50 backdrop-blur-md">
                <div className="flex items-center gap-2">
                    <span className="text-2xl">🔭</span>
                    <span className="font-bold text-lg tracking-tight">CodeLens</span>
                </div>
                <div className="flex gap-6 text-sm text-cl-text-secondary font-medium">
                    <a href="#" className="hover:text-cl-text transition-colors">Features</a>
                    <a href="#" className="hover:text-cl-text transition-colors">Documentation</a>
                    <a href="#" className="hover:text-cl-text transition-colors">Enterprise</a>
                </div>
            </header>

            {/* Hero Section */}
            <main className="relative z-10 flex flex-col items-center justify-center pt-32 pb-20 px-4 text-center">
                <div className="inline-block mb-6 px-3 py-1 bg-cl-border/50 border border-cl-border text-cl-text-secondary text-xs rounded-full shadow-sm glass-panel font-medium backdrop-blur-md flex items-center gap-2">
                    <span className="flex h-2 w-2 relative">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cl-blue opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-cl-blue"></span>
                    </span>
                    CodeLens 2.0 is now live
                </div>

                <h1 className="text-6xl md:text-7xl font-extrabold tracking-tighter mb-6 leading-tight max-w-4xl glow-text">
                    Understand any codebase <br />
                    <span className="bg-clip-text text-transparent bg-gradient-to-r from-cl-blue to-teal-400">
                        in seconds.
                    </span>
                </h1>

                <p className="text-lg md:text-xl text-cl-text-secondary mb-12 max-w-2xl font-light">
                    Paste a GitHub URL or drop a ZIP. Our parallelized LLM pipeline maps your entire architecture, traces execution flows, and detects security vulnerabilities instantly.
                </p>

                {/* Input Area */}
                <div className="w-full max-w-2xl relative mb-20 group">
                    <div className="absolute -inset-1 bg-gradient-to-r from-cl-blue/30 to-teal-400/30 rounded-xl blur opacity-75 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>

                    <div className="relative glass-panel rounded-xl p-2 shadow-2xl flex flex-col md:flex-row gap-2 border border-cl-border bg-cl-surface">
                        <div className="flex-1 flex items-center bg-cl-bg border border-cl-border rounded-lg focus-within:ring-1 focus-within:ring-cl-blue transition-all">
                            {mode === 'url' ? (
                                <div className="flex w-full items-center pl-3">
                                    <Github size={20} className="text-cl-text-secondary" />
                                    <input
                                        type="text"
                                        value={url}
                                        onChange={(e) => setUrl(e.target.value)}
                                        onKeyPress={handleKeyPress}
                                        placeholder="https://github.com/expressjs/express"
                                        className="w-full bg-transparent border-none outline-none text-cl-text p-3 text-sm font-mono placeholder:text-cl-text-secondary/50"
                                    />
                                </div>
                            ) : (
                                <div
                                    onDrop={handleDrop}
                                    onDragOver={handleDragOver}
                                    onDragLeave={handleDragLeave}
                                    onClick={() => document.getElementById('zipFileInput').click()}
                                    className={`flex w-full items-center justify-center p-3 border border-dashed rounded-lg transition-colors cursor-pointer ${dragOver ? 'border-cl-blue bg-cl-blue/10 text-cl-blue' : 'border-cl-border text-cl-text-secondary hover:border-cl-text opacity-70'}`}
                                >
                                    <input
                                        type="file"
                                        id="zipFileInput"
                                        accept=".zip"
                                        className="hidden"
                                        onChange={(e) => {
                                            const selectedFile = e.target.files[0]
                                            if (selectedFile && selectedFile.name.endsWith('.zip')) {
                                                setFile(selectedFile)
                                                setError('')
                                            } else if (selectedFile) {
                                                setError('Please select a .zip file')
                                            }
                                        }}
                                    />
                                    <Upload size={18} className="mr-2" />
                                    <span className="text-sm">
                                        {file ? file.name : 'Drop a .zip file or click to browse'}
                                    </span>
                                </div>
                            )}
                        </div>

                        <button
                            onClick={handleSubmit}
                            className="bg-cl-text text-cl-bg hover:bg-white px-6 py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all shrink-0 shadow-[0_0_20px_rgba(255,255,255,0.1)]"
                        >
                            Analyze Codebase
                            <ArrowRight size={18} />
                        </button>
                    </div>

                    <div className="flex justify-center mt-4 gap-4 text-xs font-medium text-cl-text-secondary/70">
                        <button onClick={() => setMode('url')} className={`hover:text-cl-text transition-colors ${mode === 'url' && 'text-cl-text'}`}>GitHub URL</button>
                        <span>•</span>
                        <button onClick={() => setMode('zip')} className={`hover:text-cl-text transition-colors ${mode === 'zip' && 'text-cl-text'}`}>ZIP Upload</button>
                    </div>

                    {error && (
                        <div className="absolute top-full mt-6 left-1/2 -translate-x-1/2 text-cl-orange text-sm bg-cl-orange/10 px-4 py-2 rounded-md border border-cl-orange/20 whitespace-nowrap">
                            {error}
                        </div>
                    )}
                </div>

                {/* Features Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl mt-8">
                    <div className="glass-panel p-6 rounded-xl border border-cl-border bg-[#0A0A0B]/80 text-left">
                        <div className="w-10 h-10 rounded-lg bg-cl-bg border border-cl-border flex items-center justify-center mb-4 text-cl-blue">
                            <Code2 size={20} />
                        </div>
                        <h3 className="text-lg font-semibold mb-2">Automated Documentation</h3>
                        <p className="text-sm text-cl-text-secondary leading-relaxed">
                            We instantly generate READMEs, architecture summaries, and module-level descriptions using advanced AI parsing.
                        </p>
                    </div>

                    <div className="glass-panel p-6 rounded-xl border border-cl-border bg-[#0A0A0B]/80 text-left">
                        <div className="w-10 h-10 rounded-lg bg-cl-bg border border-cl-border flex items-center justify-center mb-4 text-cl-green">
                            <Zap size={20} />
                        </div>
                        <h3 className="text-lg font-semibold mb-2">Execution Flow Tracing</h3>
                        <p className="text-sm text-cl-text-secondary leading-relaxed">
                            Understand how the whole system connects. We trace down from the entry points to map out logic flows.
                        </p>
                    </div>

                    <div className="glass-panel p-6 rounded-xl border border-cl-border bg-[#0A0A0B]/80 text-left">
                        <div className="w-10 h-10 rounded-lg bg-cl-bg border border-cl-border flex items-center justify-center mb-4 text-cl-orange">
                            <Shield size={20} />
                        </div>
                        <h3 className="text-lg font-semibold mb-2">Security Scanning</h3>
                        <p className="text-sm text-cl-text-secondary leading-relaxed">
                            Detect hardcoded secrets, SQL injections, and unsafe configurations. Get AI-generated remediation guides instantly.
                        </p>
                    </div>
                </div>
            </main>
        </div>
    )
}
