import React, { useState, useCallback } from 'react'
import { Telescope, RefreshCw, FileCode2, GitBranch, Blocks, Cpu, Workflow, AlertTriangle, Download, ShieldAlert, MessageSquare } from 'lucide-react'
import SummaryTab from './tabs/SummaryTab'
import FileTreeTab from './tabs/FileTreeTab'
import ModulesTab from './tabs/ModulesTab'
import FunctionsTab from './tabs/FunctionsTab'
import ExecutionFlowTab from './tabs/ExecutionFlowTab'
import CodeSmellsTab from './tabs/CodeSmellsTab'
import SecurityScanTab from './tabs/SecurityScanTab'
import CodePreviewSidebar from './CodePreviewSidebar'
import ChatBox from './ChatBox'
import { exportToMarkdown } from '../utils/exportMarkdown'

const TABS = [
    { id: 'summary', label: 'Summary', icon: FileCode2 },
    { id: 'filetree', label: 'File Tree', icon: GitBranch },
    { id: 'modules', label: 'Modules', icon: Blocks },
    { id: 'functions', label: 'Functions', icon: Cpu },
    { id: 'execution', label: 'Execution Flow', icon: Workflow },
    { id: 'smells', label: 'Code Smells', icon: AlertTriangle },
    { id: 'security', label: 'Security Scan', icon: ShieldAlert },
]

export default function Dashboard({ result, onReset }) {
    const [activeTab, setActiveTab] = useState('summary')
    const [sidebarFile, setSidebarFile] = useState(null)
    const [sidebarLine, setSidebarLine] = useState(null)
    const [showChat, setShowChat] = useState(false)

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
        <div className="h-screen flex bg-cl-bg overflow-hidden text-cl-text font-sans selection:bg-cl-blue/30">
            {/* ── Left Navigation Sidebar ──────────────────────────────────────── */}
            <nav className="w-64 bg-cl-surface border-r border-cl-border flex flex-col flex-shrink-0 z-20">
                {/* Logo Area */}
                <div className="h-14 flex items-center px-6 border-b border-cl-border mb-4">
                    <span className="text-xl mr-2">🔭</span>
                    <span className="font-bold tracking-tight">CodeLens</span>
                </div>

                {/* Vertical Tabs */}
                <div className="flex-1 px-3 space-y-1 overflow-y-auto">
                    <div className="text-xs font-semibold text-cl-text-secondary/70 uppercase tracking-wider mb-3 px-3 mt-2">
                        Analysis
                    </div>
                    {TABS.map((tab) => {
                        const Icon = tab.icon
                        const isActive = activeTab === tab.id
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-all
                                 ${isActive
                                        ? 'bg-cl-blue/10 text-cl-blue shadow-sm border border-cl-blue/20'
                                        : 'text-cl-text-secondary hover:bg-cl-hover hover:text-cl-text border border-transparent'
                                    }`}
                            >
                                <Icon size={16} className={isActive ? "text-cl-blue" : "opacity-70"} />
                                {tab.label}
                            </button>
                        )
                    })}
                </div>

                {/* Chat Toggle Button (Bottom) */}
                <div className="p-3 border-t border-cl-border">
                    <button
                        onClick={() => setShowChat(!showChat)}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-all border
                            ${showChat ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30' : 'bg-cl-hover text-cl-text border-cl-border hover:border-cl-text-secondary/50'}`}
                    >
                        <MessageSquare size={16} className={showChat ? "text-indigo-400" : "text-cl-text-secondary"} />
                        {showChat ? "Close AI Chat" : "Ask Codebase AI"}
                    </button>
                </div>
            </nav>

            {/* ── Main Content Area ───────────────────────────────────────────── */}
            <main className="flex-1 flex flex-col min-w-0 relative">
                {/* Top Header Bar */}
                <header className="h-14 bg-cl-bg/80 backdrop-blur-md border-b border-cl-border flex items-center justify-between px-6 flex-shrink-0 z-10 gap-4">

                    {/* Repository Breadcrumb String */}
                    <div className="flex items-center gap-2 min-w-0 flex-1 truncate">
                        <span className="text-cl-text-secondary">Repository</span>
                        <span className="text-cl-text-secondary">/</span>
                        <span className="font-mono text-sm tracking-tight truncate font-semibold">
                            {result.repo_name.replace('https://github.com/', '')}
                        </span>

                        <div className="hidden md:flex items-center gap-2 ml-4 border-l border-cl-border pl-4">
                            <span className="px-2 py-0.5 bg-cl-surface border border-cl-border text-cl-text-secondary text-xs rounded-md">
                                {result.primary_language}
                            </span>
                            <span className="text-cl-text-secondary text-xs">
                                {stats.total_files} files · {formattedLines} lines
                            </span>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-3 shrink-0">
                        <button
                            onClick={() => exportToMarkdown(result)}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-cl-text-secondary
                             bg-cl-surface border border-cl-border rounded-lg
                             hover:text-cl-text hover:border-cl-text-secondary transition-all glass-panel"
                        >
                            <Download size={14} />
                            <span>Export</span>
                        </button>
                        <button
                            onClick={onReset}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-cl-bg
                             bg-cl-text rounded-lg hover:bg-white transition-all shadow-md"
                        >
                            <RefreshCw size={14} />
                            <span>New Scan</span>
                        </button>
                    </div>
                </header>

                {/* Tab Content & Sidebar Split */}
                <div className="flex-1 flex overflow-hidden relative">
                    <div className={`flex-1 overflow-y-auto transition-all duration-300 relative ${sidebarFile ? 'mr-0' : ''}`}>
                        <div className="animate-slideInUp h-full" key={activeTab}>
                            {activeTab === 'summary' && <SummaryTab result={result} />}
                            {activeTab === 'filetree' && <FileTreeTab result={result} onFileClick={handleFileClick} />}
                            {activeTab === 'modules' && <ModulesTab result={result} onFileClick={handleFileClick} />}
                            {activeTab === 'functions' && <FunctionsTab result={result} onFileClick={handleFileClick} />}
                            {activeTab === 'execution' && <ExecutionFlowTab result={result} />}
                            {activeTab === 'smells' && <CodeSmellsTab result={result} onFileClick={handleFileClick} data={result} />}
                            {activeTab === 'security' && <SecurityScanTab result={result} onFileClick={handleFileClick} />}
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

                {/* Floating ChatBox Overlay */}
                {showChat && (
                    <div className="absolute bottom-4 right-4 w-96 h-[500px] z-50 rounded-xl overflow-hidden shadow-2xl border border-indigo-500/30 bg-cl-surface flex flex-col animate-slideInUp">
                        <div className="bg-indigo-500/10 p-3 border-b border-indigo-500/20 flex items-center justify-between">
                            <span className="font-semibold text-sm text-indigo-400 flex items-center gap-2">
                                <MessageSquare size={16} /> Repository AI
                            </span>
                            <button onClick={() => setShowChat(false)} className="text-cl-text-secondary hover:text-cl-text">×</button>
                        </div>
                        <div className="flex-1 overflow-hidden relative">
                            <ChatBox repoMap={result.repo_map} inPopover={true} />
                        </div>
                    </div>
                )}
            </main>
        </div>
    )
}
