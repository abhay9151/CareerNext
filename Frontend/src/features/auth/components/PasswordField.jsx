import { useState } from "react"
import InputField from "./InputField.jsx"

const PasswordField = (props) => {
    const [visible, setVisible] = useState(false)

    return (
        <InputField
            {...props}
            type={visible ? "text" : "password"}
            icon="lock"
            trailing={
                <button
                    className="auth-field__toggle"
                    type="button"
                    aria-label={visible ? "Hide password" : "Show password"}
                    aria-pressed={visible}
                    onClick={() => setVisible(current => !current)}
                >
                    {visible
                        ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" /><path d="M9.9 5.2A10.7 10.7 0 0 1 12 5c5.5 0 9 7 9 7a15 15 0 0 1-3.1 3.8M6.2 6.2C3.9 7.8 3 12 3 12s3.5 7 9 7a9.8 9.8 0 0 0 3-.5" /></svg>
                        : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z" /><circle cx="12" cy="12" r="3" /></svg>}
                </button>
            }
        />
    )
}

export default PasswordField
