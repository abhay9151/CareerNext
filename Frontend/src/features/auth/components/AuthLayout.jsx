import "../auth.form.scss"

const FEATURES = [
    { icon: "spark", label: "ATS score & skill gap report" },
    { icon: "chat", label: "Technical + behavioural questions" },
    { icon: "document", label: "ATS-friendly resume builder" }
]

const FeatureIcon = ({ type }) => {
    if (type === "chat") {
        return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-6.5a7.5 7.5 0 1 1 17-3Z" /><path d="M8 11h.01M12 11h.01M16 11h.01" /></svg>
    }

    if (type === "document") {
        return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" /><path d="M14 2v6h6M8 13h8M8 17h8" /></svg>
    }

    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" /><path d="m19 14 .9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9L19 14Z" /></svg>
}

const BrandMark = () => (
    <span className="auth-brand__mark" aria-hidden="true">
        <svg viewBox="0 0 24 24"><path d="M12 2.5 14.3 9.7 21.5 12l-7.2 2.3L12 21.5l-2.3-7.2L2.5 12l7.2-2.3L12 2.5Z" /></svg>
    </span>
)

const AuthLayout = ({ title, subtitle, children, footer }) => (
    <main className="auth-page">
        <section className="auth-brand" aria-label="CareerNext_AI">
            <div className="auth-brand__glow auth-brand__glow--crimson" />
            <div className="auth-brand__glow auth-brand__glow--purple" />
            <div className="auth-brand__content">
                <div className="auth-brand__logo">
                    <BrandMark />
                    <span>CareerNext_AI</span>
                </div>
                <div className="auth-brand__message">
                    <p className="auth-brand__eyebrow">YOUR NEXT CHAPTER STARTS HERE</p>
                    <h2>Crack your next interview with confidence.</h2>
                    <p className="auth-brand__description">
                        Analyze your resume, find skill gaps, and practice role-specific questions powered by AI.
                    </p>
                    <ul className="auth-brand__features">
                        {FEATURES.map(feature => (
                            <li key={feature.label}>
                                <span className="auth-brand__feature-icon"><FeatureIcon type={feature.icon} /></span>
                                {feature.label}
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="auth-score-card" aria-label="Example ATS score: 82 percent">
                    <div className="auth-score-card__ring"><span>82%</span></div>
                    <div>
                        <p className="auth-score-card__label">ATS Score</p>
                        <p className="auth-score-card__detail">Your resume is looking strong</p>
                    </div>
                    <span className="auth-score-card__status" aria-hidden="true">↗</span>
                </div>
                <p className="auth-brand__copyright">© 2026 CareerNext_AI. Built for your next big move.</p>
            </div>
        </section>

        <section className="auth-form-panel">
            <div className="auth-mobile-logo">
                <BrandMark />
                <span>CareerNext_AI</span>
            </div>
            <div className="auth-card">
                <header className="auth-card__header">
                    <p className="auth-card__eyebrow">LET'S GET YOU READY</p>
                    <h1>{title}</h1>
                    <p>{subtitle}</p>
                </header>

                {children}
                <div className="auth-card__footer">{footer}</div>
            </div>
        </section>
    </main>
)

export default AuthLayout
