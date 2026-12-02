import { useEffect, useState } from "react"
import "../style/analysis-loader.scss"

const STEPS = [
    "Reading your resume",
    "Understanding the target job role",
    "Comparing skills and finding gaps",
    "Calculating your ATS score",
    "Generating technical questions",
    "Preparing behavioural questions",
    "Finalizing your interview plan"
]

const TIPS = [
    "Tip: Use numbers in your resume, like 'improved speed by 30%'.",
    "Tip: Mirror keywords from the job description in your skills section.",
    "Tip: Use the STAR method for behavioural answers.",
    "Tip: Keep your resume to one page if you have under 3 years of experience."
]

const AnalysisLoader = ({ isLoading, error, onRetry, onCancel, onComplete }) => {
    const [elapsedSeconds, setElapsedSeconds] = useState(0)
    const [tipIndex, setTipIndex] = useState(0)

    useEffect(() => {
        let elapsedTimer
        let tipTimer
        let completionTimer

        if (error) {
            return undefined
        }

        if (isLoading) {
            const startedAt = Date.now()
            elapsedTimer = window.setInterval(() => {
                setElapsedSeconds((Date.now() - startedAt) / 1000)
            }, 250)
            tipTimer = window.setInterval(() => {
                setTipIndex(index => (index + 1) % TIPS.length)
            }, 4000)
        } else {
            completionTimer = window.setTimeout(() => {
                onComplete?.()
            }, 700)
        }

        return () => {
            window.clearInterval(elapsedTimer)
            window.clearInterval(tipTimer)
            window.clearTimeout(completionTimer)
        }
    }, [isLoading, error, onComplete])

    const isDone = !isLoading && !error

    if (error) {
        return (
            <main className="analysis-loader analysis-loader--error" aria-live="polite">
                <div className="analysis-loader__card">
                    <div className="analysis-loader__error-icon" aria-hidden="true">!</div>
                    <h1>We couldn't finish your interview plan</h1>
                    <p className="analysis-loader__error-message">{error}</p>
                    {onRetry && <button className="analysis-loader__button" onClick={onRetry}>Retry</button>}
                </div>
            </main>
        )
    }

    const activeStep = isLoading
        ? Math.min(STEPS.length - 1, Math.floor(elapsedSeconds / 4))
        : STEPS.length
    const progress = isLoading
        ? Math.min(94, Math.round(95 * (1 - Math.exp(-elapsedSeconds / 14))))
        : 100
    const activeMessage = isLoading
        ? `${STEPS[activeStep]} — in progress`
        : "Analysis complete"

    return (
        <main className="analysis-loader">
            <p className="analysis-loader__sr-only" aria-live="polite">{activeMessage}</p>
            <div className="analysis-loader__card">
                <div className="analysis-loader__orb" aria-hidden="true">
                    <span className="analysis-loader__orb-core" />
                    <span className="analysis-loader__orb-ring analysis-loader__orb-ring--one" />
                    <span className="analysis-loader__orb-ring analysis-loader__orb-ring--two" />
                </div>

                <h1>{isDone ? "Your interview plan is ready" : "Building your interview plan"}</h1>
                <p className="analysis-loader__subtitle">
                    {isDone
                        ? "Done! Your personalized analysis is complete."
                        : "Our AI is reviewing your experience and matching it to the role."}
                </p>

                <ol className="analysis-loader__steps">
                    {STEPS.map((step, index) => {
                        const done = isDone || (!isLoading && !error) || index < activeStep
                        const active = isLoading && index === activeStep
                        const state = done ? "done" : active ? "active" : "pending"

                        return (
                            <li className={`analysis-loader__step analysis-loader__step--${state}`} key={step}>
                                <span className="analysis-loader__step-icon" aria-hidden="true">
                                    {done
                                        ? <span className="analysis-loader__check">✓</span>
                                        : active
                                            ? <span className="analysis-loader__spinner" />
                                            : <span className="analysis-loader__pending-dot" />}
                                </span>
                                <span>{step}</span>
                                <span className="analysis-loader__sr-only">
                                    {done ? " — complete" : active ? " — in progress" : " — pending"}
                                </span>
                            </li>
                        )
                    })}
                </ol>

                <div className="analysis-loader__progress">
                    <div className="analysis-loader__progress-label">
                        <span>{isDone ? "Done!" : "Analysis progress"}</span>
                        <span>{progress}%</span>
                    </div>
                    <div
                        className="analysis-loader__progress-track"
                        role="progressbar"
                        aria-label="Interview analysis progress"
                        aria-valuemin="0"
                        aria-valuemax="100"
                        aria-valuenow={progress}
                    >
                        <span style={{ width: `${progress}%` }} />
                    </div>
                </div>

                {isLoading && elapsedSeconds >= 15 && (
                    <p className="analysis-loader__long-wait">
                        Taking a bit longer than usual, hang tight...
                    </p>
                )}

                {isLoading && elapsedSeconds >= 45 && onCancel && (
                    <button className="analysis-loader__button analysis-loader__button--secondary" onClick={onCancel}>
                        Cancel analysis
                    </button>
                )}
                {isLoading && elapsedSeconds >= 45 && !onCancel && onRetry && (
                    <button className="analysis-loader__button analysis-loader__button--secondary" onClick={onRetry}>
                        Try again
                    </button>
                )}

                {isLoading && (
                    <p className="analysis-loader__tip" key={tipIndex}>
                        {TIPS[tipIndex]}
                    </p>
                )}
            </div>
        </main>
    )
}

export default AnalysisLoader
