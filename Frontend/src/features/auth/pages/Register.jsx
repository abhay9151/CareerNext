import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import AuthLayout from '../components/AuthLayout.jsx'
import InputField from '../components/InputField.jsx'
import PasswordField from '../components/PasswordField.jsx'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const Register = () => {
    const navigate = useNavigate()
    const [ username, setUsername ] = useState("")
    const [ email, setEmail ] = useState("")
    const [ password, setPassword ] = useState("")
    const [ error, setError ] = useState("")

    const { loading, handleRegister } = useAuth()

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")
        try {
            const succeeded = await handleRegister({username,email,password})
            if (succeeded) navigate("/")
        } catch (err) {
            setError(err.message)
        }
    }

    const emailError = email && !EMAIL_PATTERN.test(email)
    const strength = password
        ? [
            password.length >= 8,
            /[a-z]/.test(password) && /[A-Z]/.test(password),
            /\d/.test(password),
            /[^a-zA-Z0-9]/.test(password)
        ].filter(Boolean).length
        : 0
    const strengthLabel = password.length === 0
        ? "Use at least 8 characters for a stronger password."
        : strength <= 1 ? "Weak password" : strength <= 2 ? "Fair password" : strength === 3 ? "Good password" : "Strong password"

    const passwordStrength = (
        <div className="auth-password-strength">
            <div className={`auth-password-strength__meter auth-password-strength__meter--${strength}`} aria-hidden="true">
                {[1, 2, 3, 4].map(segment => <span key={segment} />)}
            </div>
            <p aria-live="polite">{strengthLabel}</p>
        </div>
    )

    return (
        <AuthLayout
            title="Create your account"
            subtitle="Build a smarter interview plan, starting today."
            footer={<p>Already have an account? <Link to="/login">Login</Link></p>}
        >
            <form className="auth-form" onSubmit={handleSubmit}>
                <InputField
                    id="username"
                    name="username"
                    label="Full name"
                    icon="user"
                    value={username}
                    onChange={event => setUsername(event.target.value)}
                    placeholder="Enter your name"
                    autoComplete="name"
                    required
                    validationMessage="Enter your name."
                />
                <InputField
                    id="email"
                    name="email"
                    label="Email address"
                    type="email"
                    icon="email"
                    value={email}
                    onChange={event => setEmail(event.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                    invalid={Boolean(emailError)}
                    errorMessage={emailError ? "Enter a valid email address." : ""}
                    validationMessage="Enter your email address."
                />
                <PasswordField
                    id="password"
                    name="password"
                    label="Password"
                    value={password}
                    onChange={event => setPassword(event.target.value)}
                    placeholder="Create a password"
                    autoComplete="new-password"
                    required
                    validationMessage="Create a password."
                    helper={passwordStrength}
                />
                <PasswordField
                    id="confirmPassword"
                    name="confirmPassword"
                    label="Confirm password"
                    placeholder="Re-enter your password"
                    autoComplete="new-password"
                    required
                    validationMessage="Confirm your password."
                />

                {error && (
                    <div className="auth-error-banner" role="alert" aria-live="polite">
                        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5M12 16h.01" /></svg>
                        <span>{error}</span>
                    </div>
                )}

                <button className="auth-submit" type="submit" disabled={loading} aria-busy={loading}>
                    {loading && <span className="auth-submit__spinner" aria-hidden="true" />}
                    {loading ? "Creating account..." : "Create account"}
                    {!loading && <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>}
                </button>
            </form>
        </AuthLayout>
    )
}

export default Register
