import React, { useState, useEffect } from 'react'
import { Check, Loader2 } from 'lucide-react'

const STEPS = [
    { label: 'Cloning repository...', key: 'clone' },
    { label: 'Scanning files and folders...', key: 'scan' },
    { label: 'Extracting modules and functions...', key: 'extract' },
    { label: 'Building dependency graph...', key: 'graph' },
    { label: 'AI generating insights...', key: 'ai' },
]

export default function LoadingScreen({ repoName }) {
    const [activeStep, setActiveStep] = useState(0)

    useEffect(() => {
        // Animate steps progressively — each step takes ~2 seconds
        const timers = STEPS.map((_, index) => {
            return setTimeout(() => {
                setActiveStep(index + 1)
            }, (index + 1) * 2000)
        })

        return () => timers.forEach(clearTimeout)
    }, [])

    const progress = (activeStep / STEPS.length) * 100

    return (
        <div className="min-h-screen bg-cl-bg flex items-center justify-center px-4">
            <div className="w-full max-w-md text-center">
                {/* Logo */}
                <h1 className="text-3xl font-mono font-bold text-cl-text mb-2">
                    🔭 CodeLens
                </h1>

                {/* Repo Name */}
                <p className="text-cl-blue font-mono text-sm mb-8">
                    {repoName || 'Analyzing...'}
                </p>

                {/* Steps */}
                <div className="text-left space-y-3 mb-8">
                    {STEPS.map((step, index) => {
                        const isComplete = index < activeStep
                        const isActive = index === activeStep
                        const isPending = index > activeStep

                        return (
                            <div
                                key={step.key}
                                className={`flex items-center gap-3 transition-all duration-500
                           ${isPending ? 'opacity-30' : 'opacity-100'}
                           ${isActive ? 'translate-x-1' : ''}`}
                                style={{
                                    transitionDelay: `${index * 100}ms`,
                                }}
                            >
                                {/* Status Icon */}
                                <div className="w-6 h-6 flex items-center justify-center flex-shrink-0">
                                    {isComplete ? (
                                        <div className="w-6 h-6 rounded-full bg-cl-green/20 flex items-center justify-center animate-in">
                                            <Check size={14} className="text-cl-green" />
                                        </div>
                                    ) : isActive ? (
                                        <Loader2 size={18} className="text-cl-blue animate-spin" />
                                    ) : (
                                        <div className="w-2 h-2 rounded-full bg-cl-border" />
                                    )}
                                </div>

                                {/* Label */}
                                <span
                                    className={`text-sm transition-colors duration-300 ${isComplete
                                            ? 'text-cl-green'
                                            : isActive
                                                ? 'text-cl-text font-medium'
                                                : 'text-cl-text-secondary'
                                        }`}
                                >
                                    {step.label}
                                </span>
                            </div>
                        )
                    })}
                </div>

                {/* Progress Bar */}
                <div className="w-full h-1.5 bg-cl-surface rounded-full overflow-hidden">
                    <div
                        className="h-full bg-gradient-to-r from-cl-blue to-cl-green rounded-full transition-all duration-700 ease-out"
                        style={{ width: `${progress}%` }}
                    />
                </div>

                {/* Time estimate */}
                <p className="mt-4 text-cl-text-secondary text-xs">
                    This usually takes 30-90 seconds depending on repo size
                </p>
            </div>
        </div>
    )
}
