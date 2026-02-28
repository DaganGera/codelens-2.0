import React, { useState, useEffect, useRef } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'

const MODULE_COLORS = [
    'bg-green-500', 'bg-blue-500', 'bg-yellow-500', 'bg-orange-500',
    'bg-purple-500', 'bg-pink-500', 'bg-cyan-500', 'bg-red-500',
    'bg-teal-500', 'bg-indigo-500',
]

export default function ModulesTab({ result, onFileClick }) {
    const [expandedModule, setExpandedModule] = useState(null)
    const mermaidRef = useRef(null)
    const [mermaidReady, setMermaidReady] = useState(false)
    const [mermaidError, setMermaidError] = useState(false)

    const modules = result.modules || []
    const moduleDescs = result.module_descriptions || {}
    const depGraph = result.dependency_graph || ''
    const funcDescs = result.function_descriptions || {}

    // Initialize Mermaid
    useEffect(() => {
        const initMermaid = async () => {
            try {
                const mermaid = (await import('mermaid')).default
                mermaid.initialize({
                    theme: 'dark',
                    themeVariables: {
                        primaryColor: '#161B22',
                        primaryTextColor: '#E6EDF3',
                        primaryBorderColor: '#30363D',
                        lineColor: '#58A6FF',
                        secondaryColor: '#21262D',
                        tertiaryColor: '#0D1117',
                    },
                    flowchart: { curve: 'basis', padding: 12 },
                    securityLevel: 'loose',
                })
                setMermaidReady(true)
            } catch (err) {
                console.error('Mermaid init failed:', err)
                setMermaidError(true)
            }
        }
        initMermaid()
    }, [])

    // Render Mermaid diagram
    useEffect(() => {
        if (mermaidReady && depGraph && mermaidRef.current) {
            const renderDiagram = async () => {
                try {
                    const mermaid = (await import('mermaid')).default
                    mermaidRef.current.innerHTML = ''
                    const { svg } = await mermaid.render('dep-graph', depGraph)
                    mermaidRef.current.innerHTML = svg
                } catch (err) {
                    console.error('Mermaid render failed:', err)
                    setMermaidError(true)
                }
            }
            renderDiagram()
        }
    }, [mermaidReady, depGraph])

    const toggleModule = (name) => {
        setExpandedModule(expandedModule === name ? null : name)
    }

    // Filter out very small modules and limit
    const displayModules = modules
        .filter(m => m.name !== '(root)' || m.file_count > 1)
        .slice(0, 20)

    return (
        <div className="p-6 max-w-5xl mx-auto space-y-6">
            {/* Module Cards */}
            <div className="space-y-3">
                {displayModules.map((mod, index) => {
                    const isExpanded = expandedModule === mod.name
                    const desc = moduleDescs[mod.name] || {}
                    const colorClass = MODULE_COLORS[index % MODULE_COLORS.length]

                    return (
                        <div
                            key={mod.name}
                            className={`bg-cl-surface border border-cl-border rounded-lg overflow-hidden transition-all duration-300 animate-slideInUp stagger-[${index % 5 + 1}]`}
                            style={{ animationDelay: `${index * 50}ms` }}
                        >
                            {/* Module Header */}
                            <div
                                onClick={() => toggleModule(mod.name)}
                                className="p-4 cursor-pointer hover:bg-cl-hover transition-colors"
                            >
                                <div className="flex items-center gap-3 mb-2">
                                    <div className={`w-3 h-3 rounded-full ${colorClass}`} />
                                    <h3 className="text-cl-text font-semibold flex-1">
                                        {mod.name}
                                    </h3>
                                    <span className="text-cl-text-secondary text-xs">
                                        {mod.file_count} files · {mod.definition_count} defs
                                    </span>
                                    {isExpanded ? (
                                        <ChevronDown size={16} className="text-cl-text-secondary" />
                                    ) : (
                                        <ChevronRight size={16} className="text-cl-text-secondary" />
                                    )}
                                </div>

                                {/* Purpose */}
                                {desc.purpose && (
                                    <p className="text-cl-text-secondary text-sm ml-6">
                                        {desc.purpose}
                                    </p>
                                )}

                                {/* File badges */}
                                <div className="flex flex-wrap gap-1.5 mt-3 ml-6">
                                    {mod.files?.slice(0, 8).map(file => (
                                        <span
                                            key={file}
                                            onClick={(e) => { e.stopPropagation(); onFileClick(file) }}
                                            className="px-2 py-0.5 text-xs bg-cl-bg border border-cl-border rounded
                               text-cl-text-secondary font-mono hover:text-cl-blue hover:border-cl-blue
                               cursor-pointer transition-colors"
                                        >
                                            {file.split('/').pop()}
                                        </span>
                                    ))}
                                    {mod.files?.length > 8 && (
                                        <span className="px-2 py-0.5 text-xs text-cl-text-secondary">
                                            +{mod.files.length - 8} more
                                        </span>
                                    )}
                                </div>

                                {/* Dependency tags */}
                                {(desc.depends_on?.length > 0 || desc.used_by?.length > 0) && (
                                    <div className="flex flex-wrap gap-2 mt-3 ml-6">
                                        {desc.depends_on?.map(dep => (
                                            <span key={dep} className="text-xs px-2 py-0.5 bg-cl-orange/10 text-cl-orange border border-cl-orange/20 rounded">
                                                → {dep}
                                            </span>
                                        ))}
                                        {desc.used_by?.map(dep => (
                                            <span key={dep} className="text-xs px-2 py-0.5 bg-cl-blue/10 text-cl-blue border border-cl-blue/20 rounded">
                                                ← {dep}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Expanded: Functions in this module */}
                            {isExpanded && (
                                <div className="border-t border-cl-border p-4 bg-cl-bg/50">
                                    <p className="text-cl-text-secondary text-xs font-medium mb-3">
                                        Functions & Classes
                                    </p>
                                    <div className="space-y-1.5">
                                        {result.definitions
                                            ?.filter(d => d.module === mod.name)
                                            .slice(0, 30)
                                            .map((def, i) => {
                                                const key = `${def.file}::${def.name}`
                                                const description = funcDescs[key] || ''
                                                return (
                                                    <div
                                                        key={i}
                                                        onClick={() => onFileClick(def.file, def.line)}
                                                        className="flex items-start gap-3 py-1.5 px-2 hover:bg-cl-hover
                                     rounded cursor-pointer transition-colors"
                                                    >
                                                        <span className={`font-mono text-xs flex-shrink-0 mt-0.5 ${def.type === 'class' ? 'text-cl-yellow' : 'text-cl-green'
                                                            }`}>
                                                            {def.type === 'class' ? 'cls' : 'fn'}
                                                        </span>
                                                        <div className="flex-1 min-w-0">
                                                            <span className="font-mono text-sm text-cl-text">
                                                                {def.name}
                                                                <span className="text-cl-text-secondary">{def.params}</span>
                                                            </span>
                                                            {description && (
                                                                <p className="text-cl-text-secondary text-xs mt-0.5 truncate">
                                                                    {description}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                )
                                            })}
                                    </div>
                                </div>
                            )}
                        </div>
                    )
                })}
            </div>

            {/* Dependency Graph */}
            {depGraph && (
                <div className="mt-8">
                    <h3 className="text-cl-text-secondary text-sm font-medium mb-4">
                        Dependency Graph
                    </h3>
                    <div className="bg-cl-surface border border-cl-border rounded-lg p-4 overflow-x-auto">
                        {mermaidError ? (
                            <pre className="text-cl-text-secondary text-xs font-mono whitespace-pre-wrap">
                                {depGraph}
                            </pre>
                        ) : (
                            <div ref={mermaidRef} className="flex justify-center" />
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}
