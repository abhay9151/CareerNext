const FIELD_ICONS = {
    email: <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>,
    lock: <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" /></svg>,
    user: <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>
}

const InputField = ({
    id,
    name,
    label,
    type = "text",
    icon,
    value,
    onChange,
    placeholder,
    autoComplete,
    required = false,
    invalid = false,
    errorMessage,
    validationMessage = "This field is required.",
    helper,
    trailing,
    inputMode
}) => (
    <div className="auth-field">
        <label className="auth-field__label" htmlFor={id}>
            {label}
            {required && <span aria-hidden="true"> *</span>}
        </label>
        <div className="auth-field__control">
            <span className="auth-field__icon">{FIELD_ICONS[icon]}</span>
            <input
                id={id}
                name={name}
                type={type}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                autoComplete={autoComplete}
                required={required}
                aria-required={required}
                aria-invalid={invalid ? "true" : undefined}
                aria-describedby={errorMessage ? `${id}-error` : `${id}-validation`}
                inputMode={inputMode}
            />
            {trailing}
        </div>
        {errorMessage
            ? <p className="auth-field__message auth-field__message--error" id={`${id}-error`} aria-live="polite">{errorMessage}</p>
            : <p className="auth-field__message auth-field__message--validation" id={`${id}-validation`}>{validationMessage}</p>}
        {helper && <div className="auth-field__helper">{helper}</div>}
    </div>
)

export default InputField
