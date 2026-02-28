import React, { useState } from 'react'
import { AlertTriangle, ChevronDown, ChevronRight, FileCode, Lightbulb } from 'lucide-react'

const SEVERITY_CONFIG = {
    high: { emoji: '🔴', label: 'High', color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/30' },
    medium: { emoji: '🟡', label: 'Medium', color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/30' },
    low: { emoji: '🟢', label: 'Low', color: 'text-green-400', bg: 'bg-green-500/10 border-green-500/30' },
}

export default function CodeSmellsTab({ data, onFileClick }) {
    const smells = data?.code_smells || []
    const summary = data?.smell_summary || {}
    const [expandedIdx, setExpandedIdx] = useState(null)
    const [filterSeverity, setFilterSeverity] = useState('all')

    const filtered = filterSeverity === 'all'
        ? smells
        : smells.filter(s => s.severity === filterSeverity)

    return (
        <div className="animate-fadeIn">
            {/* Summary Bar */}
            <div className="flex items-center gap-4 mb-6 p-4 bg-cl-surface border border-cl-border rounded-lg">
                <AlertTriangle size={20} className="text-cl-yellow" />
                <span className="text-cl-text font-semibold">
                    {summary.total || 0} code smells found
                </span>
                <div className="flex gap-3 ml-auto text-sm">
                    {summary.high > 0 && (
                        <span className="text-red-400">🔴 {summary.high} high</span>
                    )}
                    {summary.medium > 0 && (
                        <span className="text-yellow-400">🟡 {summary.medium} medium</span>
                    )}
                    {summary.low > 0 && (
                        <span className="text-green-400">🟢 {summary.low} low</span>
                    )}
                    {summary.total === 0 && (
                        <span className="text-green-400">✨ Clean codebase!</span>
                    )}
                </div>
            </div>

            {/* Filter Buttons */}
            <div className="flex gap-2 mb-4">
                {['all', 'high', 'medium', 'low'].map((sev) => (
                    <button
                        key={sev}
                        onClick={() => setFilterSeverity(sev)}
                        className={`px-3 py-1 text-xs rounded-full border transition-all duration-200 ${filterSeverity === sev
                                ? 'bg-cl-blue text-white border-cl-blue'
                                : 'bg-cl-surface text-cl-text-secondary border-cl-border hover:border-cl-text-secondary'
                            }`}
                    >
                        {sev === 'all' ? `All (${summary.total || 0})` :
                            `${SEVERITY_CONFIG[sev].emoji} ${SEVERITY_CONFIG[sev].label} (${summary[sev] || 0})`}
                    </button>
                ))}
            </div>

            {/* Smell Cards */}
            <div className="space-y-2">
                {filtered.map((smell, idx) => {
                    const sev = SEVERITY_CONFIG[smell.severity] || SEVERITY_CONFIG.low
                    const isExpanded = expandedIdx === idx

                    return (
                        <div
                            key={idx}
                            className={`border rounded-lg transition-all duration-200 cursor-pointer
                                ${sev.bg} hover:brightness-110`}
                            onClick={() => setExpandedIdx(isExpanded ? null : idx)}
                            style={{ animationDelay: `${idx * 30}ms` }}
                        >
                            {/* Header */}
                            <div className="flex items-center gap-3 p-3">
                                {isExpanded
                                    ? <ChevronDown size={14} className="text-cl-text-secondary" />
                                    : <ChevronRight size={14} className="text-cl-text-secondary" />
                                }
                                <span className="text-base">{sev.emoji}</span>
                                <span className={`font-medium text-sm ${sev.color}`}>
                                    {smell.type}
                                </span>
                                <span className="text-cl-text text-sm font-mono">
                                    {smell.name}
                                </span>
                                <span
                                    className="ml-auto text-xs text-cl-text-secondary hover:text-cl-blue cursor-pointer"
                                    onClick={(e) => {
                                        e.stopPropagation()
                                        if (onFileClick) onFileClick(smell.file, smell.line)
                                    }}
                                >
                                    <FileCode size={12} className="inline mr-1" />
                                    {smell.file}
                                </span>
                            </div>

                            {/* Expanded Detail */}
                            {isExpanded && (
                                <div className="px-3 pb-3 pl-10 space-y-2 animate-fadeIn">
                                    <p className="text-sm text-cl-text-secondary">
                                        {smell.detail}
                                    </p>
                                    <div className="flex items-start gap-2 mt-2 p-2 bg-cl-bg rounded border border-cl-border">
                                        <Lightbulb size={14} className="text-cl-yellow mt-0.5 flex-shrink-0" />
                                        <p className="text-sm text-cl-text">
                                            <span className="text-cl-yellow font-medium">Suggestion: </span>
                                            {smell.suggestion}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    )
                })}
            </div>

            {filtered.length === 0 && smells.length > 0 && (
                <p className="text-cl-text-secondary text-center py-8">
                    No {filterSeverity}-severity smells found.
                </p>
            )}

            {smells.length === 0 && (
                <div className="text-center py-12">
                    <p className="text-4xl mb-3">✨</p>
                    <p className="text-cl-text font-medium">No code smells detected!</p>
                    <p className="text-cl-text-secondary text-sm mt-1">This codebase looks clean.</p>
                </div>
            )}
        </div>
    )
}
