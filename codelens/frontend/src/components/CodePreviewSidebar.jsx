import React, { useEffect, useRef, useMemo } from 'react'
import { X, Copy, Check, FileCode } from 'lucide-react'

// Basic syntax highlighting keywords
const KEYWORDS = {
    python: ['def', 'class', 'import', 'from', 'return', 'if', 'elif', 'else', 'for', 'while', 'try', 'except', 'finally', 'with', 'as', 'yield', 'async', 'await', 'lambda', 'pass', 'break', 'continue', 'raise', 'in', 'not', 'and', 'or', 'is', 'None', 'True', 'False', 'self'],
    javascript: ['function', 'const', 'let', 'var', 'return', 'if', 'else', 'for', 'while', 'class', 'import', 'export', 'from', 'default', 'new', 'this', 'async', 'await', 'try', 'catch', 'finally', 'throw', 'typeof', 'instanceof', 'true', 'false', 'null', 'undefined', 'switch', 'case', 'break', 'continue', 'yield'],
    typescript: ['function', 'const', 'let', 'var', 'return', 'if', 'else', 'for', 'while', 'class', 'import', 'export', 'from', 'default', 'new', 'this', 'async', 'await', 'try', 'catch', 'finally', 'throw', 'typeof', 'instanceof', 'true', 'false', 'null', 'undefined', 'interface', 'type', 'enum', 'extends', 'implements'],
    java: ['public', 'private', 'protected', 'class', 'interface', 'extends', 'implements', 'import', 'return', 'if', 'else', 'for', 'while', 'try', 'catch', 'finally', 'throw', 'new', 'this', 'super', 'void', 'int', 'String', 'boolean', 'static', 'final', 'abstract'],
}

function highlightLine(text, language) {
    const keywords = KEYWORDS[language] || KEYWORDS.javascript

    // Simple token-based highlighting
    let result = []
    let i = 0

    while (i < text.length) {
        // Comments
        if (text[i] === '#' || (text[i] === '/' && text[i + 1] === '/')) {
            result.push(<span key={i} className="text-cl-text-secondary">{text.slice(i)}</span>)
            break
        }

        // Strings
        if (text[i] === '"' || text[i] === "'" || text[i] === '`') {
            const quote = text[i]
            let end = i + 1
            while (end < text.length && text[end] !== quote) {
                if (text[end] === '\\') end++
                end++
            }
            end = Math.min(end + 1, text.length)
            result.push(<span key={i} className="text-[#A5D6FF]">{text.slice(i, end)}</span>)
            i = end
            continue
        }

        // Words (keywords/identifiers)
        if (/[a-zA-Z_]/.test(text[i])) {
            let end = i
            while (end < text.length && /[a-zA-Z0-9_]/.test(text[end])) end++
            const word = text.slice(i, end)
            if (keywords.includes(word)) {
                result.push(<span key={i} className="text-[#FF7B72]">{word}</span>)
            } else {
                result.push(<span key={i}>{word}</span>)
            }
            i = end
            continue
        }

        result.push(<span key={i}>{text[i]}</span>)
        i++
    }

    return result
}

export default function CodePreviewSidebar({ file, highlightLine: highlightLineNum, onClose }) {
    const [copied, setCopied] = React.useState(false)
    const codeRef = useRef(null)

    const content = file.content || ''
    const lines = useMemo(() => content.split('\n'), [content])
    const language = file.language || 'other'

    // Scroll to highlighted line
    useEffect(() => {
        if (highlightLineNum && codeRef.current) {
            const lineEl = codeRef.current.querySelector(`[data-line="${highlightLineNum}"]`)
            if (lineEl) {
                lineEl.scrollIntoView({ behavior: 'smooth', block: 'center' })
            }
        }
    }, [highlightLineNum])

    const handleCopyPath = () => {
        navigator.clipboard.writeText(file.path).then(() => {
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        })
    }

    return (
        <div className="w-[42%] min-w-[400px] h-full bg-cl-bg border-l border-cl-border flex flex-col animate-slideIn flex-shrink-0">
            {/* Header */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-cl-border bg-cl-surface flex-shrink-0">
                <FileCode size={16} className="text-cl-blue flex-shrink-0" />
                <div className="flex-1 min-w-0">
                    <p className="font-mono text-sm text-cl-text truncate">
                        {file.path?.split('/').pop()}
                    </p>
                    <p className="text-cl-text-secondary text-xs truncate">
                        {file.path}
                        <span className="ml-2 px-1.5 py-0 bg-cl-blue/20 text-cl-blue rounded text-[10px]">
                            {language}
                        </span>
                        <span className="ml-2">{file.line_count || lines.length} lines</span>
                    </p>
                </div>

                <button
                    onClick={handleCopyPath}
                    className="p-1.5 text-cl-text-secondary hover:text-cl-text rounded transition-colors"
                    title="Copy file path"
                >
                    {copied ? <Check size={14} className="text-cl-green" /> : <Copy size={14} />}
                </button>

                <button
                    onClick={onClose}
                    className="p-1.5 text-cl-text-secondary hover:text-cl-text rounded transition-colors"
                >
                    <X size={16} />
                </button>
            </div>

            {/* Code */}
            <div ref={codeRef} className="flex-1 overflow-auto font-mono text-sm">
                <table className="w-full border-collapse">
                    <tbody>
                        {lines.map((line, idx) => {
                            const lineNum = idx + 1
                            const isHighlighted = lineNum === highlightLineNum

                            return (
                                <tr
                                    key={idx}
                                    data-line={lineNum}
                                    className={isHighlighted ? 'bg-cl-yellow/10' : 'hover:bg-cl-hover/30'}
                                >
                                    <td className="px-3 py-0 text-cl-text-secondary text-right select-none w-12 text-xs border-r border-cl-border/30 align-top">
                                        {lineNum}
                                    </td>
                                    <td className="px-4 py-0 text-cl-text whitespace-pre overflow-x-auto">
                                        {highlightLine(line, language)}
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    )
}
