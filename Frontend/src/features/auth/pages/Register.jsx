import React, { useState } from 'react'
import Loader from '../../../components/Loader'
import { useNavigate, Link, Navigate } from 'react-router'
import "../auth.form.css"
import { useAuth } from '../hooks/useAuth'
import { AuthLayout, AuthField, PasswordInput, SubmitButton, FormError } from '../components/AuthLayout'
import { ICONS } from '../components/authIcons'

const MIN_PASSWORD_LENGTH = 6
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validate({ username, email, password }) {
    const errors = {}
    if (!username.trim()) errors.username = "Choose a username."
    else if (username.trim().length < 3) errors.username = "Username must be at least 3 characters."
    if (!email.trim()) errors.email = "Enter your email address."
    else if (!EMAIL_PATTERN.test(email.trim())) errors.email = "That doesn't look like a valid email."
    if (!password) errors.password = "Create a password."
    else if (password.length < MIN_PASSWORD_LENGTH) errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`
    return errors
}

const Register = () => {

    const navigate = useNavigate()
    const [ username, setUsername ] = useState("")
    const [ email, setEmail ] = useState("")
    const [ password, setPassword ] = useState("")
    const [ fieldErrors, setFieldErrors ] = useState({})
    const [ error, setError ] = useState("")
    const [ submitting, setSubmitting ] = useState(false)

    const { user, loading, handleRegister } = useAuth()

    const clearError = (field) => {
        setError("")
        setFieldErrors(prev => ({ ...prev, [ field ]: undefined }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")

        const errors = validate({ username, email, password })
        setFieldErrors(errors)
        if (Object.keys(errors).length > 0) return

        setSubmitting(true)
        try {
            await handleRegister({ username: username.trim(), email: email.trim(), password })
            navigate("/")
        } catch (err) {
            setError(err.message)
            setSubmitting(false)
        }
    }

    // Checking for an existing session on first load
    if (loading) {
        return <Loader message='Loading' />
    }

    // Already logged in: nothing to do here
    if (user && !submitting) {
        return <Navigate to='/' replace />
    }

    return (
        <AuthLayout
            title='Create your account'
            subtitle='Get a personalized interview plan in about 30 seconds.'
            footer={<>Already have an account? <Link to='/login'>Log in</Link></>}>

            <form className='auth-form' onSubmit={handleSubmit} noValidate>
                <FormError message={error} />

                <AuthField id='username' label='Username' icon={ICONS.user} error={fieldErrors.username}>
                    <input
                        value={username}
                        onChange={(e) => { setUsername(e.target.value); clearError('username') }}
                        type='text' id='username' name='username'
                        placeholder='e.g. alex_dev'
                        autoComplete='username' autoFocus required
                        aria-invalid={!!fieldErrors.username}
                        aria-describedby={fieldErrors.username ? 'username-message' : undefined} />
                </AuthField>

                <AuthField id='email' label='Email' icon={ICONS.mail} error={fieldErrors.email}>
                    <input
                        value={email}
                        onChange={(e) => { setEmail(e.target.value); clearError('email') }}
                        type='email' id='email' name='email'
                        placeholder='you@example.com'
                        autoComplete='email' required
                        aria-invalid={!!fieldErrors.email}
                        aria-describedby={fieldErrors.email ? 'email-message' : undefined} />
                </AuthField>

                <AuthField
                    id='password' label='Password' icon={ICONS.lock}
                    error={fieldErrors.password}
                    hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}>
                    <PasswordInput
                        value={password}
                        onChange={(e) => { setPassword(e.target.value); clearError('password') }}
                        id='password' name='password'
                        placeholder='Create a password'
                        autoComplete='new-password' required
                        aria-invalid={!!fieldErrors.password}
                        aria-describedby='password-message' />
                </AuthField>

                <SubmitButton submitting={submitting} submittingText='Creating account...'>
                    Create account
                </SubmitButton>
            </form>
        </AuthLayout>
    )
}

export default Register
