import React, { useState } from 'react'
import Loader from '../../../components/Loader'
import { useNavigate, Link, Navigate } from 'react-router'
import "../auth.form.css"
import { useAuth } from '../hooks/useAuth'
import { AuthLayout, AuthField, PasswordInput, SubmitButton, FormError } from '../components/AuthLayout'
import { ICONS } from '../components/authIcons'

const Login = () => {

    const { user, loading, handleLogin } = useAuth()
    const navigate = useNavigate()

    const [ email, setEmail ] = useState("")
    const [ password, setPassword ] = useState("")
    const [ submitting, setSubmitting ] = useState(false)
    const [ error, setError ] = useState("")

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")

        if (!email.trim() || !password) {
            setError("Please enter your email and password.")
            return
        }

        setSubmitting(true)
        try {
            await handleLogin({ email: email.trim(), password })
            navigate('/')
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
            title='Welcome back'
            subtitle='Log in to continue preparing for your interviews.'
            footer={<>Don't have an account? <Link to='/register'>Create one</Link></>}>

            <form className='auth-form' onSubmit={handleSubmit} noValidate>
                <FormError message={error} />

                <AuthField id='email' label='Email' icon={ICONS.mail}>
                    <input
                        value={email}
                        onChange={(e) => { setEmail(e.target.value); setError("") }}
                        type='email' id='email' name='email'
                        placeholder='you@example.com'
                        autoComplete='email' autoFocus required />
                </AuthField>

                <AuthField id='password' label='Password' icon={ICONS.lock}>
                    <PasswordInput
                        value={password}
                        onChange={(e) => { setPassword(e.target.value); setError("") }}
                        id='password' name='password'
                        placeholder='Enter your password'
                        autoComplete='current-password' required />
                </AuthField>

                <SubmitButton submitting={submitting} submittingText='Logging in...'>
                    Log in
                </SubmitButton>
            </form>
        </AuthLayout>
    )
}

export default Login
