import React, { useState, useRef, useEffect } from 'react'
import ReactMarkdown from 'react-markdown'
import { Send, ChevronDown, Loader2, MessageSquare } from 'lucide-react'
import { sendChat } from '../api'

export default function ChatBox({ repoMap }) {
    const [isOpen, setIsOpen] = useState(false)
    const [input, setInput] = useState('')
    const [messages, setMessages] = useState([])
    const [loading, setLoading] = useState(false)
    const messagesEndRef = useRef(null)
    const inputRef = useRef(null)

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    const handleSend = async () => {
        if (!input.trim() || loading) return

        const question = input.trim()
        setInput('')
        setMessages(prev => [...prev, { role: 'user', content: question }])
        setIsOpen(true)
        setLoading(true)

        try {
            const history = messages.map(m => ({
                role: m.role,
                content: m.content,
            }))
            const response = await sendChat(question, repoMap, history)
            setMessages(prev => [...prev, {
                role: 'assistant',
                content: response.answer || 'No response received.',
            }])
        } catch (err) {
            setMessages(prev => [...prev, {
                role: 'assistant',
                content: `Error: ${err.message || 'Failed to get response'}`,
            }])
        } finally {
            setLoading(false)
        }
    }

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleSend()
        }
    }

    return (
        <div className="flex-shrink-0">
            {/* Chat Panel (expandable) */}
            {isOpen && messages.length > 0 && (
                <div className="h-[40vh] bg-cl-surface border-t border-cl-border flex flex-col">
                    {/* Panel header */}
                    <div className="flex items-center justify-between px-4 py-2 border-b border-cl-border/50">
                        <div className="flex items-center gap-2 text-cl-text-secondary text-xs">
                            <MessageSquare size={12} />
                            Chat ({messages.length} messages)
                        </div>
                        <button
                            onClick={() => setIsOpen(false)}
                            className="p-1 text-cl-text-secondary hover:text-cl-text rounded transition-colors"
                        >
                            <ChevronDown size={14} />
                        </button>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                        {messages.map((msg, i) => (
                            <div
                                key={i}
                                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                            >
                                <div className={`max-w-[80%] px-4 py-2.5 rounded-lg text-sm ${msg.role === 'user'
                                        ? 'bg-[#1f3451] text-cl-text ml-8'
                                        : 'bg-cl-surface border border-cl-border text-cl-text mr-8'
                                    }`}>
                                    {msg.role === 'assistant' ? (
                                        <div className="prose prose-invert prose-sm max-w-none chat-content">
                                            <ReactMarkdown
                                                components={{
                                                    p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                                                    code: ({ children, inline, className }) =>
                                                        inline !== false ? (
                                                            <code className="bg-cl-bg text-cl-green text-xs px-1 py-0.5 rounded font-mono">
                                                                {children}
                                                            </code>
                                                        ) : (
                                                            <pre className="bg-cl-bg p-2 rounded text-xs font-mono overflow-x-auto my-2">
                                                                <code>{children}</code>
                                                            </pre>
                                                        ),
                                                    ul: ({ children }) => <ul className="mb-2 ml-4 list-disc">{children}</ul>,
                                                    li: ({ children }) => <li className="mb-1">{children}</li>,
                                                }}
                                            >
                                                {msg.content}
                                            </ReactMarkdown>
                                        </div>
                                    ) : (
                                        msg.content
                                    )}
                                </div>
                            </div>
                        ))}

                        {/* Loading indicator */}
                        {loading && (
                            <div className="flex justify-start">
                                <div className="bg-cl-surface border border-cl-border rounded-lg px-4 py-3">
                                    <Loader2 size={16} className="text-cl-blue animate-spin" />
                                </div>
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>
                </div>
            )}

            {/* Input Bar (always visible) */}
            <div className="h-[56px] bg-cl-surface border-t border-cl-border flex items-center px-4 gap-3">
                {messages.length > 0 && !isOpen && (
                    <button
                        onClick={() => setIsOpen(true)}
                        className="p-1.5 text-cl-text-secondary hover:text-cl-text rounded transition-colors"
                    >
                        <MessageSquare size={16} />
                    </button>
                )}

                <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask anything about this codebase..."
                    className="flex-1 bg-cl-bg border border-cl-border rounded-lg px-4 py-2
                     text-sm text-cl-text placeholder-cl-text-secondary
                     focus:outline-none focus:border-cl-blue transition-colors"
                />

                <button
                    onClick={handleSend}
                    disabled={!input.trim() || loading}
                    className={`p-2 rounded-lg transition-all ${input.trim() && !loading
                            ? 'bg-cl-blue text-white hover:bg-blue-500'
                            : 'bg-cl-border text-cl-text-secondary cursor-not-allowed'
                        }`}
                >
                    <Send size={16} />
                </button>
            </div>
        </div>
    )
}
