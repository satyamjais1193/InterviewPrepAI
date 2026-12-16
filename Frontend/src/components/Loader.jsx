import React, { useEffect, useState } from 'react'
import './loader.css'

// Full-screen animated loader.
// `message` is the main text; `steps` (optional) are hints that rotate every few
// seconds so long waits (like AI generation) never look frozen.
// `step` / `percent` (optional) show real progress from a background job;
// when given they replace the rotating hint and fill the progress bar.
const Loader = ({ message = 'Loading', steps = [], step = null, percent = null }) => {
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

            {step ? (
                <p className='loader-step loader-step--live'>{step}</p>
            ) : steps.length > 0 && (
                <p key={stepIndex} className='loader-step'>{steps[stepIndex]}</p>
            )}

            {percent > 0 ? (
                <div className='loader-bar loader-bar--determinate' aria-hidden='true'>
                    <span style={{ width: `${Math.min(percent, 100)}%` }} />
                </div>
            ) : (steps.length > 0 || step) && (
                <div className='loader-bar' aria-hidden='true'>
                    <span />
                </div>
            )}
        </main>
    )
}

export default Loader
