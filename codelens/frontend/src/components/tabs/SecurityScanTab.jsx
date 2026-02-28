import React, { useState } from 'react'
import { ShieldAlert, AlertTriangle, Info, MapPin } from 'lucide-react'
import ReactMarkdown from 'react-markdown'

export default function SecurityScanTab({ result, onFileClick }) {
    const findings = result.security_findings || []
    const explanations = result.security_explanations || ''

    // Group findings by vulnerability type
    const groupedFindings = findings.reduce((acc, finding) => {
        if (!acc[finding.vuln_type]) {
            acc[finding.vuln_type] = {
                name: finding.name,
                severity: finding.severity_badge,
                description: finding.description,
                instances: []
            }
        }
        acc[finding.vuln_type].instances.push(finding)
        return acc
    }, {})

    return (
        <div className="flex h-full">
            {/* Left: Interactive List of Findings */}
            <div className="w-1/2 border-r border-cl-border p-6 overflow-y-auto">
                <div className="flex items-center gap-3 mb-6">
                    <ShieldAlert size={28} className={findings.length > 0 ? "text-cl-red" : "text-cl-green"} />
                    <div>
                        <h2 className="text-xl font-bold text-cl-text">Security Scan</h2>
                        <p className="text-sm text-cl-text-secondary">
                            {findings.length} potential vulnerabilities detected
                        </p>
                    </div>
                </div>

                {findings.length === 0 ? (
                    <div className="bg-cl-green/10 border border-cl-green/20 rounded-lg p-6 text-center mt-8">
                        <ShieldAlert size={48} className="text-cl-green mx-auto mb-4 opacity-50" />
                        <h3 className="text-lg font-medium text-cl-green mb-2">Codebase Looks Secure</h3>
                        <p className="text-cl-text-secondary text-sm">
                            No hardcoded secrets, SQL injections, or unsafe evals were detected in the source files.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {Object.entries(groupedFindings).map(([type, group], index) => (
                            <div
                                key={type}
                                className={`bg-cl-surface border border-cl-border rounded-lg overflow-hidden animate-slideInUp stagger-[${(index % 5) + 1}]`}
                                style={{ animationDelay: `${index * 50}ms` }}
                            >
                                <div className="p-4 border-b border-cl-border bg-cl-bg/50">
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="font-semibold text-cl-text flex items-center gap-2">
                                            <span>{group.severity}</span>
                                            {group.name}
                                        </h3>
                                        <span className="text-xs bg-cl-bg px-2 py-0.5 rounded-full border border-cl-border text-cl-text-secondary">
                                            {group.instances.length} found
                                        </span>
                                    </div>
                                    <p className="text-xs text-cl-text-secondary">{group.description}</p>
                                </div>

                                <div className="p-2 space-y-1 bg-cl-surface/50">
                                    {group.instances.map((instance, i) => (
                                        <div
                                            key={i}
                                            onClick={() => onFileClick(instance.file, instance.line)}
                                            className="px-3 py-2 hover:bg-cl-hover rounded cursor-pointer transition-colors group/item"
                                        >
                                            <div className="flex items-center gap-2 mb-1">
                                                <MapPin size={12} className="text-cl-text-secondary" />
                                                <span className="font-mono text-xs text-cl-blue group-hover/item:underline truncate">
                                                    {instance.file}:{instance.line}
                                                </span>
                                            </div>
                                            <pre className="font-mono text-xs text-cl-text bg-cl-bg p-2 rounded border border-cl-border overflow-x-auto">
                                                <code>{instance.code_snippet}</code>
                                            </pre>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Right: AI Explanations & Remediation */}
            <div className="w-1/2 p-6 overflow-y-auto bg-cl-surface/30">
                <div className="flex items-center gap-2 mb-6">
                    <Info size={18} className="text-cl-blue" />
                    <h3 className="font-semibold text-cl-text">AI Remediation Guide</h3>
                </div>

                {explanations ? (
                    <div className="prose prose-invert max-w-none text-sm">
                        <ReactMarkdown
                            components={{
                                h1: ({ children }) => <h1 className="text-xl font-bold text-cl-text mb-4 pb-2 border-b border-cl-border mt-6 first:mt-0">{children}</h1>,
                                h2: ({ children }) => <h2 className="text-lg font-semibold text-cl-text mt-5 mb-3">{children}</h2>,
                                h3: ({ children }) => <h3 className="text-base font-medium text-cl-text mt-4 mb-2">{children}</h3>,
                                p: ({ children }) => <p className="text-cl-text-secondary leading-relaxed mb-4">{children}</p>,
                                ul: ({ children }) => <ul className="list-disc pl-5 mb-4 text-cl-text-secondary space-y-1">{children}</ul>,
                                ol: ({ children }) => <ol className="list-decimal pl-5 mb-4 text-cl-text-secondary space-y-1">{children}</ol>,
                                li: ({ children }) => <li>{children}</li>,
                                code: ({ inline, children }) => inline
                                    ? <code className="bg-cl-bg text-cl-orange px-1 rounded text-xs border border-cl-border font-mono">{children}</code>
                                    : <pre className="bg-cl-bg p-3 rounded-lg border border-cl-border overflow-x-auto text-xs font-mono my-4"><code>{children}</code></pre>,
                                strong: ({ children }) => <strong className="text-cl-text font-semibold">{children}</strong>
                            }}
                        >
                            {explanations}
                        </ReactMarkdown>
                    </div>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-cl-text-secondary opacity-50">
                        <ShieldAlert size={48} className="mb-4" />
                        <p>No security AI insights generated.</p>
                    </div>
                )}
            </div>
        </div>
    )
}
