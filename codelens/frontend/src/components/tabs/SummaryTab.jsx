import React, { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import { Copy, Check, FileText, Download, AlignLeft } from 'lucide-react'

export default function SummaryTab({ result }) {
    const [copied, setCopied] = useState(false)
    const [viewMode, setViewMode] = useState('summary') // 'summary' or 'readme'

    const contentToDisplay = viewMode === 'summary'
        ? (result.summary || 'No summary available.')
        : (result.readme || 'Generating README...')

    const handleCopy = () => {
        navigator.clipboard.writeText(contentToDisplay).then(() => {
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        })
    }

    const handleDownload = () => {
        if (!result.readme) return
        const blob = new Blob([result.readme], { type: 'text/markdown' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `README-${result.repo_name.replace('/', '-')}.md`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
    }

    return (
        <div className="max-w-4xl mx-auto p-6 md:p-8 relative h-full flex flex-col">

            {/* ── Top Bar Controls ── */}
            <div className="flex items-center justify-between mb-8 pb-4 border-b border-cl-border">
                {/* View Toggle */}
                <div className="flex bg-cl-surface p-1 rounded-lg border border-cl-border">
                    <button
                        onClick={() => setViewMode('summary')}
                        className={`flex items-center gap-2 px-4 py-1.5 text-sm rounded cursor-pointer transition-colors ${viewMode === 'summary'
                                ? 'bg-cl-blue text-white shadow-sm'
                                : 'text-cl-text-secondary hover:text-cl-text'
                            }`}
                    >
                        <AlignLeft size={16} />
                        AI Summary
                    </button>
                    <button
                        onClick={() => setViewMode('readme')}
                        className={`flex items-center gap-2 px-4 py-1.5 text-sm rounded cursor-pointer transition-colors ${viewMode === 'readme'
                                ? 'bg-indigo-500 text-white shadow-sm'
                                : 'text-cl-text-secondary hover:text-cl-text'
                            }`}
                    >
                        <FileText size={16} />
                        Generated README
                    </button>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-3">
                    {viewMode === 'readme' && (
                        <button
                            onClick={handleDownload}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium
                               bg-indigo-500/10 border border-indigo-500/30 rounded-lg text-indigo-400
                               hover:bg-indigo-500/20 transition-all"
                        >
                            <Download size={14} />
                            Download .md
                        </button>
                    )}

                    <button
                        onClick={handleCopy}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium
                           bg-cl-surface border border-cl-border rounded-lg text-cl-text-secondary
                           hover:text-cl-text hover:border-cl-text-secondary transition-all"
                    >
                        {copied ? (
                            <>
                                <Check size={14} className="text-cl-green" />
                                <span className="text-cl-green">Copied!</span>
                            </>
                        ) : (
                            <>
                                <Copy size={14} />
                                Copy {viewMode === 'summary' ? 'Summary' : 'README'}
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* ── Markdown Content ── */}
            <div className="prose prose-invert max-w-none summary-content flex-1 animate-fadeIn" key={viewMode}>
                <ReactMarkdown
                    components={{
                        h1: ({ children }) => (
                            <h1 className="text-cl-text font-bold text-3xl mt-2 mb-6 border-b border-cl-border pb-4">
                                {children}
                            </h1>
                        ),
                        h2: ({ children }) => (
                            <h2 className={`font-semibold text-lg mt-8 mb-4 pb-2 border-b border-cl-border ${viewMode === 'readme' ? 'text-indigo-400' : 'text-cl-blue'
                                }`}>
                                {children}
                            </h2>
                        ),
                        h3: ({ children }) => (
                            <h3 className="text-cl-text font-medium text-base mt-6 mb-3">{children}</h3>
                        ),
                        p: ({ children }) => (
                            <p className="text-cl-text-secondary leading-7 mb-4">{children}</p>
                        ),
                        ul: ({ children }) => (
                            <ul className="space-y-2 mb-4 ml-4 text-cl-text-secondary">{children}</ul>
                        ),
                        ol: ({ children }) => (
                            <ol className="space-y-2 mb-4 ml-4 list-decimal text-cl-text-secondary">{children}</ol>
                        ),
                        li: ({ children }) => (
                            <li className="leading-7 pl-1 marker:text-cl-border">
                                {children}
                            </li>
                        ),
                        strong: ({ children }) => (
                            <strong className="text-cl-text font-semibold">{children}</strong>
                        ),
                        code: ({ children, inline }) =>
                            inline ? (
                                <code className="bg-cl-surface text-cl-green font-mono text-xs px-1.5 py-0.5 rounded border border-cl-border">
                                    {children}
                                </code>
                            ) : (
                                <code className="block bg-[#0f111a] p-4 rounded-lg font-mono text-sm text-cl-text overflow-x-auto border border-cl-border my-4 shadow-inner">
                                    {children}
                                </code>
                            ),
                        a: ({ children, href }) => (
                            <a href={href} target="_blank" rel="noopener noreferrer" className="text-cl-blue hover:underline">
                                {children}
                            </a>
                        )
                    }}
                >
                    {contentToDisplay}
                </ReactMarkdown>
            </div>
        </div>
    )
}
