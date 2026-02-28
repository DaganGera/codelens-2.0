import React, { useState, useMemo } from 'react'
import { Search, Filter } from 'lucide-react'

export default function FunctionsTab({ result, onFileClick }) {
    const [search, setSearch] = useState('')
    const [moduleFilter, setModuleFilter] = useState('all')

    const definitions = result.definitions || []
    const funcDescs = result.function_descriptions || {}
    const modules = result.modules || []

    // Group definitions by file
    const grouped = useMemo(() => {
        const groups = {}
        definitions.forEach(def => {
            if (!groups[def.file]) groups[def.file] = []
            groups[def.file].push(def)
        })
        return groups
    }, [definitions])

    // Filter by search and module
    const filteredFiles = useMemo(() => {
        return Object.entries(grouped).filter(([file, defs]) => {
            // Module filter
            if (moduleFilter !== 'all') {
                const anyMatch = defs.some(d => d.module === moduleFilter)
                if (!anyMatch) return false
            }
            // Search filter
            if (search) {
                const q = search.toLowerCase()
                const fileMatch = file.toLowerCase().includes(q)
                const defMatch = defs.some(d => d.name.toLowerCase().includes(q))
                return fileMatch || defMatch
            }
            return true
        })
    }, [grouped, search, moduleFilter])

    return (
        <div className="h-full flex flex-col">
            {/* Top bar: module filter + search */}
            <div className="flex items-center gap-3 p-4 border-b border-cl-border flex-shrink-0">
                {/* Module dropdown */}
                <div className="relative">
                    <select
                        value={moduleFilter}
                        onChange={(e) => setModuleFilter(e.target.value)}
                        className="appearance-none px-3 py-2 pr-8 bg-cl-surface border border-cl-border
                       rounded-lg text-sm text-cl-text cursor-pointer
                       focus:outline-none focus:border-cl-blue"
                    >
                        <option value="all">All Modules</option>
                        {modules.filter(m => m.name !== '(root)').map(m => (
                            <option key={m.name} value={m.name}>{m.name}</option>
                        ))}
                    </select>
                    <Filter size={12} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-cl-text-secondary pointer-events-none" />
                </div>

                {/* Search */}
                <div className="relative flex-1 max-w-md">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-cl-text-secondary" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search functions..."
                        className="w-full pl-9 pr-3 py-2 bg-cl-surface border border-cl-border rounded-lg
                       text-sm text-cl-text placeholder-cl-text-secondary
                       focus:outline-none focus:border-cl-blue"
                    />
                </div>

                {/* Count */}
                <span className="text-cl-text-secondary text-xs">
                    {definitions.length} definitions
                </span>
            </div>

            {/* Function list grouped by file */}
            <div className="flex-1 overflow-y-auto">
                {filteredFiles.map(([file, defs], index) => (
                    <div
                        key={file}
                        className={`border-b border-cl-border/50 animate-slideInUp stagger-[${index % 5 + 1}]`}
                        style={{ animationDelay: `${index * 50}ms` }}
                    >
                        {/* File header */}
                        <div className="sticky top-0 bg-cl-bg/95 backdrop-blur px-4 py-2 border-b border-cl-border/30">
                            <span
                                onClick={() => onFileClick(file)}
                                className="font-mono text-sm text-cl-blue cursor-pointer hover:underline"
                            >
                                {file.split('/').pop()}
                            </span>
                            <span className="text-cl-text-secondary text-xs ml-2">
                                {file}
                            </span>
                        </div>

                        {/* Definitions */}
                        {defs
                            .filter(d => !search || d.name.toLowerCase().includes(search.toLowerCase()))
                            .map((def, i) => {
                                const key = `${def.file}::${def.name}`
                                const description = funcDescs[key] || ''

                                return (
                                    <div
                                        key={i}
                                        onClick={() => onFileClick(def.file, def.line)}
                                        className="flex items-start gap-4 px-4 py-3 hover:bg-cl-hover
                             cursor-pointer transition-colors border-b border-cl-border/20"
                                    >
                                        {/* Signature */}
                                        <div className="flex-1 min-w-0">
                                            <span className={`font-mono text-sm ${def.type === 'class' ? 'text-cl-yellow' : 'text-cl-green'
                                                }`}>
                                                {def.type === 'class' ? 'class ' : ''}
                                                {def.name}
                                                {def.type !== 'class' && (
                                                    <span className="text-cl-text-secondary">{def.params}</span>
                                                )}
                                            </span>
                                            {def.parent_class && (
                                                <span className="text-cl-text-secondary text-xs ml-2">
                                                    in {def.parent_class}
                                                </span>
                                            )}
                                        </div>

                                        {/* AI Description */}
                                        <p className="text-cl-text-secondary text-xs max-w-md truncate flex-shrink-0">
                                            {description || '(no description)'}
                                        </p>
                                    </div>
                                )
                            })}
                    </div>
                ))}

                {filteredFiles.length === 0 && (
                    <div className="text-center text-cl-text-secondary py-12">
                        No functions found matching your filter.
                    </div>
                )}
            </div>
        </div>
    )
}
