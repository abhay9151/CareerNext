import { useEffect, useState } from 'react'
import './resume-generation-modal.scss'

const STEPS = [
    'Analyzing your resume',
    'Matching keywords to your target role',
    'Rewriting bullet points with impact',
    'Optimizing for ATS',
    'Formatting your resume',
    'Generating your PDF',
    'Almost there, finishing touches...'
]

const STEP_STARTS = [0, 20, 42, 64, 86, 108, 130]

const TIPS = [
    "Tip: Use numbers in your resume, like 'improved speed by 30%'.",
    'Tip: Mirror keywords from the job description.',
    'Tip: Keep your resume to one page if you have under 3 years of experience.',
    'Tip: Use strong action verbs like Built, Led, Optimized.'
]

const formatElapsed = (seconds) => {
    const minutes = Math.floor(seconds / 60).toString().padStart(2, '0')
    const remainder = (seconds % 60).toString().padStart(2, '0')
    return `${minutes}:${remainder}`
}

const ResumeGenerationModal = ({ isOpen, status, error, onCancel, onRetry, onClose, onDownloadAgain }) => {
    const [elapsed, setElapsed] = useState(0)
    const [activeStep, setActiveStep] = useState(0)
    const [tipIndex, setTipIndex] = useState(0)
    const [progress, setProgress] = useState(0)

    useEffect(() => {
        if (!isOpen || status !== 'loading') return undefined

        const startedAt = Date.now()

        const progressInterval = window.setInterval(() => {
            const seconds = Math.floor((Date.now() - startedAt) / 1000)
            const nextStep = STEP_STARTS.reduce(
                (current, start, index) => seconds >= start ? index : current,
                0
            )
            const estimate = Math.min(92, Math.floor(92 * (1 - Math.exp(-seconds / 52))))

            setElapsed(seconds)
            setActiveStep(nextStep)
            setProgress(estimate)
        }, 1000)

        return () => window.clearInterval(progressInterval)
    }, [isOpen, status])

    useEffect(() => {
        if (!isOpen || status !== 'loading') return undefined

        const tipInterval = window.setInterval(() => {
            setTipIndex(index => (index + 1) % TIPS.length)
        }, 5000)

        return () => window.clearInterval(tipInterval)
    }, [isOpen, status])

    useEffect(() => {
        if (!isOpen || status !== 'loading') return undefined

        const warnBeforeUnload = (event) => {
            event.preventDefault()
            event.returnValue = ''
        }

        window.addEventListener('beforeunload', warnBeforeUnload)
        return () => window.removeEventListener('beforeunload', warnBeforeUnload)
    }, [isOpen, status])

    useEffect(() => {
        if (!isOpen || status !== 'success') return undefined

        const closeTimeout = window.setTimeout(onClose, 2000)
        return () => window.clearTimeout(closeTimeout)
    }, [isOpen, status, onClose])

    if (!isOpen) return null

    const isLoading = status === 'loading'
    const isSuccess = status === 'success'

    return (
        <div className='resume-modal-backdrop'>
            <section
                className='resume-modal'
                role='dialog'
                aria-modal='true'
                aria-labelledby='resume-modal-title'
            >
                {isSuccess ? (
                    <div className='resume-modal__success' role='status' aria-live='polite'>
                        <div className='resume-modal__success-icon' aria-hidden='true'>✓</div>
                        <h2 id='resume-modal-title'>Your resume is ready!</h2>
                        <p>Your ATS-friendly PDF has been downloaded.</p>
                        <div className='resume-modal__progress'>
                            <div className='resume-modal__progress-label'>
                                <span>Progress</span>
                                <span>100%</span>
                            </div>
                            <div className='resume-modal__progress-track' role='progressbar' aria-valuemin='0' aria-valuemax='100' aria-valuenow='100'>
                                <span style={{ width: '100%' }} />
                            </div>
                        </div>
                        <button className='resume-modal__button' onClick={onDownloadAgain}>
                            Download again
                        </button>
                    </div>
                ) : (
                    <>
                        {isLoading && (
                            <div className='resume-modal__visual' aria-hidden='true'>
                                <span className='resume-modal__glow' />
                                <span className='resume-modal__document'>
                                    <span />
                                    <span />
                                    <span />
                                </span>
                                <span className='resume-modal__scan-line' />
                            </div>
                        )}

                        <header className='resume-modal__header'>
                            <h2 id='resume-modal-title'>
                                {status === 'error' ? 'We couldn’t finish your resume' : 'Building your ATS-friendly resume'}
                            </h2>
                            <p>
                                {status === 'error'
                                    ? 'Something went wrong while generating your PDF.'
                                    : 'This usually takes 2-3 minutes. Please keep this tab open.'}
                            </p>
                        </header>

                        {isLoading ? (
                            <>
                                <p className='resume-modal__sr-only' aria-live='polite' aria-atomic='true'>
                                    Current step: {STEPS[activeStep]}
                                </p>
                                <ol className='resume-modal__steps' aria-label='Resume generation progress' aria-live='polite'>
                                    {STEPS.map((step, index) => {
                                        const stepStatus = index < activeStep ? 'done' : index === activeStep ? 'active' : 'pending'
                                        return (
                                            <li className={`resume-modal__step resume-modal__step--${stepStatus}${index === STEPS.length - 1 && stepStatus === 'active' ? ' resume-modal__step--last' : ''}`} key={step}>
                                                <span className='resume-modal__step-indicator' aria-hidden='true'>
                                                    {stepStatus === 'done' ? '✓' : stepStatus === 'active' ? <span className='resume-modal__spinner' /> : ''}
                                                </span>
                                                <span>{step}</span>
                                            </li>
                                        )
                                    })}
                                </ol>

                                <div className='resume-modal__progress'>
                                    <div className='resume-modal__progress-label'>
                                        <span>Progress</span>
                                        <span>{progress}%</span>
                                    </div>
                                    <div className='resume-modal__progress-track' role='progressbar' aria-valuemin='0' aria-valuemax='100' aria-valuenow={progress}>
                                        <span style={{ width: `${progress}%` }} />
                                    </div>
                                </div>

                                <div className='resume-modal__footer'>
                                    <span>Elapsed: {formatElapsed(elapsed)}</span>
                                    <p key={tipIndex} className='resume-modal__tip'>{TIPS[tipIndex]}</p>
                                </div>
                                <button className='resume-modal__button resume-modal__button--secondary' onClick={onCancel}>
                                    Cancel
                                </button>
                            </>
                        ) : (
                            <div className='resume-modal__error' role='alert'>
                                <p>{error}</p>
                                <div className='resume-modal__actions'>
                                    <button className='resume-modal__button' onClick={onRetry}>Retry</button>
                                    <button className='resume-modal__button resume-modal__button--secondary' onClick={onClose}>Cancel</button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </section>
        </div>
    )
}

export default ResumeGenerationModal
