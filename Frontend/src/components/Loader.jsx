import React, { useEffect, useState } from 'react'
import './loader.css'

// Full-screen animated loader.
// `message` is the main text; `steps` (optional) are hints that rotate every few
// seconds so long waits (like AI generation) never look frozen.
const Loader = ({ message = 'Loading', steps = [] }) => {
    const [ stepIndex, setStepIndex ] = useState(0)

    useEffect(() => {
        if (steps.length < 2) return
        const timer = setInterval(() => {
            setStepIndex(i => (i + 1) % steps.length)
        }, 3000)
        return () => clearInterval(timer)
    }, [ steps.length ])

    return (
        <main className='loader-screen' role='status' aria-live='polite'>
            <div className='loader-spinner' aria-hidden='true'>
                <span className='loader-ring' />
                <span className='loader-ring loader-ring--inner' />
            </div>

            <h1 className='loader-message'>
                {message}
                <span className='loader-dots' aria-hidden='true'>
                    <span>.</span><span>.</span><span>.</span>
                </span>
            </h1>

            {steps.length > 0 && (
                <p key={stepIndex} className='loader-step'>{steps[stepIndex]}</p>
            )}

            {steps.length > 0 && (
                <div className='loader-bar' aria-hidden='true'>
                    <span />
                </div>
            )}
        </main>
    )
}

export default Loader
