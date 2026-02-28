import React, { useState, useCallback } from 'react'
import { Telescope, RefreshCw, FileCode2, GitBranch, Blocks, Cpu, Workflow } from 'lucide-react'
import SummaryTab from './tabs/SummaryTab'
import FileTreeTab from './tabs/FileTreeTab'
import ModulesTab from './tabs/ModulesTab'
import FunctionsTab from './tabs/FunctionsTab'
import ExecutionFlowTab from './tabs/ExecutionFlowTab'
import CodePreviewSidebar from './CodePreviewSidebar'
import ChatBox from './ChatBox'

const TABS = [
    { id: 'summary', label: 'Summary', icon: FileCode2 },
    { id: 'filetree', label: 'File Tree', icon: GitBranch },
    { id: 'modules', label: 'Modules', icon: Blocks },
    { id: 'functions', label: 'Functions', icon: Cpu },
    { id: 'execution', label: 'Execution Flow', icon: Workflow },
]

export default function Dashboard({ result, onReset }) {
    const [activeTab, setActiveTab] = useState('summary')
    const [sidebarFile, setSidebarFile] = useState(null)
    const [sidebarLine, setSidebarLine] = useState(null)

    const handleFileClick = useCallback((filePath, line) => {
        const file = result.flat_files?.find(f => f.path === filePath)
        if (file) {
            setSidebarFile(file)
            setSidebarLine(line || null)
        }
    }, [result])

    const closeSidebar = useCallback(() => {
        setSidebarFile(null)
        setSidebarLine(null)
    }, [])

    const stats = result.stats || {}
    const totalLines = stats.total_lines || 0
    const formattedLines = totalLines > 1000
        ? `${(totalLines / 1000).toFixed(1)}k`
        : totalLines

    return (
        <div className="h-screen flex flex-col bg-cl-bg overflow-hidden">
            {/* ── Top Bar ──────────────────────────────────────────────── */}
            <div className="h-[52px] bg-cl-surface border-b border-cl-border flex items-center px-4 flex-shrink-0">
                {/* Left: Logo */}
                <div className="flex items-center gap-2 mr-6">
                    <span className="text-lg">🔭</span>
                    <span className="font-mono font-bold text-cl-text text-sm">CodeLens</span>
                </div>

                {/* Center: Repo info */}
                <div className="flex items-center gap-3 flex-1">
                    <span className="font-mono text-cl-text text-sm font-medium">
                        {result.repo_name}
                    </span>
                    <span className="px-2 py-0.5 bg-cl-blue/20 text-cl-blue text-xs rounded font-medium">
                        {result.primary_language}
                    </span>
                    <span className="text-cl-text-secondary text-xs">
                        {stats.total_files} files · {formattedLines} lines
                    </span>
                    {result.analysis_time && (
                        <span className="text-cl-text-secondary text-xs opacity-50">
                            · {result.analysis_time}s
                        </span>
                    )}
                </div>

                {/* Right: New Repo button */}
                <button
                    onClick={onReset}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-cl-text-secondary
                     bg-cl-surface border border-cl-border rounded-lg
                     hover:text-cl-text hover:border-cl-text-secondary transition-all"
                >
                    <RefreshCw size={14} />
                    New Repo
                </button>
            </div>

            {/* ── Tab Bar ──────────────────────────────────────────────── */}
            <div className="h-[40px] bg-cl-surface border-b border-cl-border flex items-end px-4 flex-shrink-0">
                {TABS.map((tab) => {
                    const Icon = tab.icon
                    const isActive = activeTab === tab.id
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium
                         transition-all duration-200 border-b-2 -mb-px
                         ${isActive
                                    ? 'text-cl-text border-cl-blue'
                                    : 'text-cl-text-secondary border-transparent hover:text-cl-text'
                                }`}
                        >
                            <Icon size={14} />
                            {tab.label}
                        </button>
                    )
                })}
            </div>

            {/* ── Main Content Area ────────────────────────────────────── */}
            <div className="flex-1 flex overflow-hidden relative">
                {/* Tab Content */}
                <div className={`flex-1 overflow-y-auto transition-all duration-200 ${sidebarFile ? 'mr-0' : ''
                    }`}>
                    <div className="animate-fadeIn" key={activeTab}>
                        {activeTab === 'summary' && <SummaryTab result={result} />}
                        {activeTab === 'filetree' && (
                            <FileTreeTab result={result} onFileClick={handleFileClick} />
                        )}
                        {activeTab === 'modules' && (
                            <ModulesTab result={result} onFileClick={handleFileClick} />
                        )}
                        {activeTab === 'functions' && (
                            <FunctionsTab result={result} onFileClick={handleFileClick} />
                        )}
                        {activeTab === 'execution' && <ExecutionFlowTab result={result} />}
                    </div>
                </div>

                {/* Code Preview Sidebar */}
                {sidebarFile && (
                    <CodePreviewSidebar
                        file={sidebarFile}
                        highlightLine={sidebarLine}
                        onClose={closeSidebar}
                    />
                )}
            </div>

            {/* ── Chat Bar ─────────────────────────────────────────────── */}
            <ChatBox repoMap={result.repo_map} />
        </div>
    )
}
