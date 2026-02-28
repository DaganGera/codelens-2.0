import React, { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import { Copy, Check } from 'lucide-react'

export default function SummaryTab({ result }) {
    const [copied, setCopied] = useState(false)

    const handleCopy = () => {
        navigator.clipboard.writeText(result.summary || '').then(() => {
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        })
    }

    return (
        <div className="max-w-3xl mx-auto p-8 relative">
            {/* Copy button */}
            <button
                onClick={handleCopy}
                className="absolute top-8 right-8 flex items-center gap-1.5 px-3 py-1.5 text-xs
                   bg-cl-surface border border-cl-border rounded-lg text-cl-text-secondary
                   hover:text-cl-text hover:border-cl-text-secondary transition-all"
            >
                {copied ? (
                    <>
                        <Check size={12} className="text-cl-green" />
                        <span className="text-cl-green">Copied!</span>
                    </>
                ) : (
                    <>
                        <Copy size={12} />
                        Copy Summary
                    </>
                )}
            </button>

            {/* Rendered markdown */}
            <div className="prose prose-invert max-w-none summary-content">
                <ReactMarkdown
                    components={{
                        h2: ({ children }) => (
                            <h2 className="text-cl-blue font-semibold text-lg mt-8 mb-3 pb-2 border-b border-cl-border">
                                {children}
                            </h2>
                        ),
                        p: ({ children }) => (
                            <p className="text-cl-text leading-7 mb-4">{children}</p>
                        ),
                        ul: ({ children }) => (
                            <ul className="space-y-2 mb-4 ml-4">{children}</ul>
                        ),
                        ol: ({ children }) => (
                            <ol className="space-y-2 mb-4 ml-4 list-decimal">{children}</ol>
                        ),
                        li: ({ children }) => (
                            <li className="text-cl-text leading-7 pl-1">
                                <span className="text-cl-text-secondary mr-1">•</span>
                                {children}
                            </li>
                        ),
                        strong: ({ children }) => (
                            <strong className="text-cl-text font-semibold">{children}</strong>
                        ),
                        code: ({ children, inline }) =>
                            inline ? (
                                <code className="bg-cl-surface text-cl-green font-mono text-sm px-1.5 py-0.5 rounded">
                                    {children}
                                </code>
                            ) : (
                                <code className="block bg-cl-surface p-3 rounded-lg font-mono text-sm text-cl-text overflow-x-auto">
                                    {children}
                                </code>
                            ),
                    }}
                >
                    {result.summary || 'No summary available. Configure GEMINI_API_KEY in .env for AI-powered analysis.'}
                </ReactMarkdown>
            </div>
        </div>
    )
}
