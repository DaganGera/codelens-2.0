import React from 'react'
import ReactMarkdown from 'react-markdown'

export default function ExecutionFlowTab({ result }) {
    const flow = result.execution_flow || ''

    return (
        <div className="max-w-3xl mx-auto p-8">
            <div className="prose prose-invert max-w-none execution-flow-content">
                <ReactMarkdown
                    components={{
                        h2: ({ children }) => (
                            <h2 className="text-cl-blue font-semibold text-lg mt-10 mb-4 pb-2 border-b border-cl-border">
                                {children}
                            </h2>
                        ),
                        h3: ({ children }) => (
                            <h3 className="text-cl-text font-semibold text-base mt-6 mb-3">
                                {children}
                            </h3>
                        ),
                        p: ({ children }) => (
                            <p className="text-cl-text leading-7 mb-3">{children}</p>
                        ),
                        ol: ({ children }) => (
                            <ol className="space-y-4 mb-6 counter-reset-item">{children}</ol>
                        ),
                        li: ({ children, ordered, index }) => (
                            <li
                                className="text-cl-text leading-7 flex gap-3 items-start opacity-0 animate-[slideInUp_0.4s_ease-out_forwards]"
                                style={{ animationDelay: `${(index || 0) * 150}ms` }}
                            >
                                <span className="text-cl-blue font-mono font-bold text-lg flex-shrink-0 w-8 text-right">
                                    {(index || 0) + 1}.
                                </span>
                                <div className="flex-1">{children}</div>
                            </li>
                        ),
                        ul: ({ children }) => (
                            <ul className="space-y-2 mb-4 ml-4">{children}</ul>
                        ),
                        strong: ({ children }) => (
                            <strong className="text-cl-text font-semibold">{children}</strong>
                        ),
                        code: ({ children, inline, className }) =>
                            inline !== false ? (
                                <code className="bg-cl-surface text-cl-green font-mono text-sm px-1.5 py-0.5 rounded border border-cl-border">
                                    {children}
                                </code>
                            ) : (
                                <pre className="bg-cl-surface p-3 rounded-lg font-mono text-sm text-cl-text border border-cl-border overflow-x-auto">
                                    <code>{children}</code>
                                </pre>
                            ),
                        pre: ({ children }) => (
                            <div className="my-3">{children}</div>
                        ),
                    }}
                >
                    {flow || 'No execution flow available. Configure GEMINI_API_KEY in .env for AI-powered analysis.'}
                </ReactMarkdown>
            </div>
        </div>
    )
}
