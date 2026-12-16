import React, { useState } from 'react'
import '../auth.css'

const FEATURES = [
    {
        title: 'Match score in seconds',
        text: 'See how well your profile fits the role before you apply.',
        icon: (<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="6" /><circle cx="12" cy="12" r="2" /></svg>),
    },
    {
        title: 'Questions built for the job',
        text: 'Technical and behavioral questions with how to answer them.',
        icon: (<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>),
    },
    {
        title: 'Tailored, ATS-friendly resume',
        text: 'Download a resume rewritten for the job description.',
        icon: (<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="8" y1="13" x2="16" y2="13" /><line x1="8" y1="17" x2="13" y2="17" /></svg>),
    },
]

// Two-column auth screen: product pitch on the left, form card on the right.
// On small screens only the form card shows.
export const AuthLayout = ({ title, subtitle, children, footer }) => (
    <main className='auth-page'>
        <section className='auth-brand' aria-hidden='true'>
            <div className='auth-brand__logo'>
                <span className='auth-brand__mark'>
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z" /></svg>
                </span>
                InterviewPrep <span className='highlight'>AI</span>
            </div>

            <h2 className='auth-brand__headline'>
                Walk into your next interview <span className='highlight'>prepared</span>.
            </h2>

            <ul className='auth-brand__features'>
                {FEATURES.map(feature => (
                    <li key={feature.title}>
                        <span className='auth-brand__icon'>{feature.icon}</span>
                        <div>
                            <p className='auth-brand__feature-title'>{feature.title}</p>
                            <p className='auth-brand__feature-text'>{feature.text}</p>
                        </div>
                    </li>
                ))}
            </ul>
        </section>

        <section className='auth-panel'>
            <div className='auth-card'>
                <header className='auth-card__header'>
                    <h1>{title}</h1>
                    <p>{subtitle}</p>
                </header>
                {children}
                <p className='auth-card__footer'>{footer}</p>
            </div>
        </section>
    </main>
)

// Labeled input with a leading icon and an optional hint/error line.
export const AuthField = ({ id, label, icon, hint, error, children }) => (
    <div className={`auth-field ${error ? 'auth-field--invalid' : ''}`}>
        <label htmlFor={id}>{label}</label>
        <div className='auth-field__control'>
            <span className='auth-field__icon' aria-hidden='true'>{icon}</span>
            {children}
        </div>
        {error
            ? <p className='auth-field__message auth-field__message--error' id={`${id}-message`}>{error}</p>
            : hint && <p className='auth-field__message' id={`${id}-message`}>{hint}</p>}
    </div>
)

// Password input with a show/hide toggle.
export const PasswordInput = (props) => {
    const [ visible, setVisible ] = useState(false)
    return (
        <>
            <input {...props} type={visible ? 'text' : 'password'} />
            <button
                type='button'
                className='auth-field__toggle'
                onClick={() => setVisible(v => !v)}
                aria-label={visible ? 'Hide password' : 'Show password'}
                aria-pressed={visible}>
                {visible
                    ? (<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" /><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" /><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" /><line x1="1" y1="1" x2="23" y2="23" /></svg>)
                    : (<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>)}
            </button>
        </>
    )
}

export const SubmitButton = ({ submitting, children, submittingText }) => (
    <button type='submit' className='auth-submit' disabled={submitting}>
        {submitting && <span className='auth-submit__spinner' aria-hidden='true' />}
        {submitting ? submittingText : children}
    </button>
)

export const FormError = ({ message }) => message ? (
    <div className='auth-alert' role='alert'>
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
        <span>{message}</span>
    </div>
) : null
