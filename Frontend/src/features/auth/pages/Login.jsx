import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import AuthLayout from '../components/AuthLayout.jsx'
import InputField from '../components/InputField.jsx'
import PasswordField from '../components/PasswordField.jsx'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const Login = () => {
    const { loading, handleLogin } = useAuth()
    const navigate = useNavigate()

    const [ email, setEmail ] = useState("")
    const [ password, setPassword ] = useState("")
    const [ error, setError ] = useState("")

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")
        try {
            const succeeded = await handleLogin({email,password})
            if (succeeded) navigate('/')
        } catch (err) {
            setError(err.message)
        }
    }

    const emailError = email && !EMAIL_PATTERN.test(email)

    return (
        <AuthLayout
            title="Welcome back"
            subtitle="Login to continue your interview preparation."
            footer={<p>Don't have an account? <Link to="/register">Register</Link></p>}
        >
            <form className="auth-form" onSubmit={handleSubmit}>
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
                <div className="auth-password-block">
                    <PasswordField
                        id="password"
                        name="password"
                        label="Password"
                        value={password}
                        onChange={event => setPassword(event.target.value)}
                        placeholder="Enter your password"
                        autoComplete="current-password"
                        required
                        validationMessage="Enter your password."
                    />
                    <a className="auth-forgot-link" href="#">Forgot password?</a>
                </div>

                {error && (
                    <div className="auth-error-banner" role="alert" aria-live="polite">
                        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5M12 16h.01" /></svg>
                        <span>{error}</span>
                    </div>
                )}

                <button className="auth-submit" type="submit" disabled={loading} aria-busy={loading}>
                    {loading && <span className="auth-submit__spinner" aria-hidden="true" />}
                    {loading ? "Signing in..." : "Login"}
                    {!loading && <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>}
                </button>
            </form>
        </AuthLayout>
    )
}

export default Login
