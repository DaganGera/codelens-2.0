import React, { useState, useMemo } from 'react'
import { ChevronRight, ChevronDown, Search, Star, File, Folder } from 'lucide-react'

const LANG_COLORS = {
    python: 'bg-blue-500',
    javascript: 'bg-yellow-500',
    typescript: 'bg-green-500',
    tsx: 'bg-green-400',
    java: 'bg-orange-500',
    go: 'bg-cyan-500',
    other: 'bg-gray-500',
}

const FILTERS = ['All', 'Source', 'Tests', 'Config', 'Docs']

export default function FileTreeTab({ result, onFileClick }) {
    const [search, setSearch] = useState('')
    const [filter, setFilter] = useState('All')
    const [expanded, setExpanded] = useState({})

    const fileTree = result.file_tree || []
    const entryPoints = new Set(result.entry_points || [])

    const toggleExpand = (path) => {
        setExpanded(prev => ({ ...prev, [path]: !prev[path] }))
    }

    const matchesFilter = (file) => {
        if (filter === 'All') return true
        const path = file.path || file.name || ''
        const name = path.toLowerCase()
        switch (filter) {
            case 'Source':
                return ['python', 'javascript', 'typescript', 'tsx', 'java', 'go'].includes(file.language)
            case 'Tests':
                return name.includes('test') || name.includes('spec')
            case 'Config':
                return name.endsWith('.json') || name.endsWith('.yml') || name.endsWith('.yaml') ||
                    name.endsWith('.toml') || name.endsWith('.cfg')
            case 'Docs':
                return name.endsWith('.md') || name.endsWith('.txt') || name.endsWith('.rst')
            default:
                return true
        }
    }

    const matchesSearch = (name) => {
        if (!search) return true
        return name.toLowerCase().includes(search.toLowerCase())
    }

    const formatSize = (bytes) => {
        if (!bytes) return ''
        if (bytes < 1024) return `${bytes}b`
        return `${(bytes / 1024).toFixed(1)}kb`
    }

    const renderNode = (node, path = '', depth = 0) => {
        if (node.type === 'file') {
            if (!matchesSearch(node.name) || !matchesFilter(node)) return null
            const fullPath = path ? `${path}/${node.name}` : node.name
            const isEntry = entryPoints.has(node.path || fullPath)
            const color = LANG_COLORS[node.language] || LANG_COLORS.other

            return (
                <div
                    key={fullPath}
                    onClick={() => onFileClick(node.path || fullPath)}
                    className={`flex items-center gap-2 py-1.5 px-3 cursor-pointer
                     hover:bg-cl-hover rounded transition-all duration-300 group
                     animate-slideInUp stagger-[${(depth % 5) + 1}] relative`}
                    style={{ animationDelay: `${(depth * 30)}ms` }}
                >
                    <div className={`w-2.5 h-2.5 rounded-full ${color} flex-shrink-0`} />
                    {isEntry && <Star size={12} className="text-cl-yellow flex-shrink-0" fill="currentColor" />}
                    <span className="font-mono text-sm text-cl-text truncate flex-1 group-hover:text-cl-blue">
                        {node.name}
                    </span>
                    <span className="text-cl-text-secondary text-xs flex-shrink-0">
                        {formatSize(node.size)}
                    </span>
                    {node.line_count && (
                        <span className="text-cl-text-secondary text-xs flex-shrink-0 opacity-50">
                            {node.line_count}L
                        </span>
                    )}
                </div>
            )
        }

        if (node.type === 'directory') {
            const fullPath = path ? `${path}/${node.name}` : node.name
            const isExpanded = expanded[fullPath] !== false // Default expanded
            const children = node.children || []
            const Chevron = isExpanded ? ChevronDown : ChevronRight

            return (
                <div key={fullPath} className={`animate-slideInUp stagger-[${(depth % 5) + 1}]`} style={{ animationDelay: `${(depth * 30)}ms` }}>
                    <div
                        onClick={() => toggleExpand(fullPath)}
                        className="flex items-center gap-2 py-1.5 px-3 cursor-pointer
                       hover:bg-cl-hover rounded transition-colors group"
                    >
                        <Chevron size={14} className="text-cl-text-secondary flex-shrink-0 group-hover:text-cl-text transition-colors" />
                        <Folder size={14} className="text-cl-blue flex-shrink-0" />
                        <span className="font-mono text-sm text-cl-text font-medium flex-1 group-hover:text-cl-blue transition-colors">
                            {node.name}
                        </span>
                        {node.file_count > 0 && (
                            <span className="text-cl-text-secondary text-xs bg-cl-surface px-1.5 py-0.5 rounded border border-cl-border">
                                {node.file_count}
                            </span>
                        )}
                    </div>
                    {isExpanded && (
                        <div className="ml-4 pl-1 border-l border-cl-border/50">
                            {children.map(child => renderNode(child, fullPath, depth + 1))}
                        </div>
                    )}
                </div>
            )
        }

        return null
    }

    return (
        <div className="flex h-full">
            {/* Left: Filter + Search */}
            <div className="w-64 border-r border-cl-border p-4 flex-shrink-0 overflow-y-auto">
                {/* Filter buttons */}
                <div className="flex flex-wrap gap-1.5 mb-4">
                    {FILTERS.map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-2.5 py-1 text-xs rounded-md transition-all ${filter === f
                                ? 'bg-cl-blue text-white'
                                : 'bg-cl-surface text-cl-text-secondary border border-cl-border hover:text-cl-text'
                                }`}
                        >
                            {f}
                        </button>
                    ))}
                </div>

                {/* Search */}
                <div className="relative">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-cl-text-secondary" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search files..."
                        className="w-full pl-9 pr-3 py-2 bg-cl-surface border border-cl-border rounded-lg
                       text-sm text-cl-text placeholder-cl-text-secondary
                       focus:outline-none focus:border-cl-blue"
                    />
                </div>

                {/* Legend */}
                <div className="mt-6 space-y-2">
                    <p className="text-cl-text-secondary text-xs font-medium mb-2">Legend</p>
                    {Object.entries(LANG_COLORS).filter(([k]) => k !== 'other').map(([lang, color]) => (
                        <div key={lang} className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${color}`} />
                            <span className="text-cl-text-secondary text-xs capitalize">{lang}</span>
                        </div>
                    ))}
                    <div className="flex items-center gap-2 mt-1">
                        <Star size={10} className="text-cl-yellow" fill="currentColor" />
                        <span className="text-cl-text-secondary text-xs">Entry Point</span>
                    </div>
                </div>
            </div>

            {/* Right: File Tree */}
            <div className="flex-1 overflow-y-auto p-3">
                {fileTree.map(node => renderNode(node, '', 0))}
            </div>
        </div>
    )
}
