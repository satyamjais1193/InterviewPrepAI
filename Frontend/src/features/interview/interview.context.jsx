import { createContext,useState } from "react";


export const InterviewContext = createContext()

export const InterviewProvider = ({ children }) => {
    const [loading, setLoading] = useState(false)
    const [report, setReport] = useState(null)
    const [reports, setReports] = useState([])
    // Live progress of a background AI job: { kind: "report" | "pdf", percent, step } or null
    const [jobProgress, setJobProgress] = useState(null)

    return (
        <InterviewContext.Provider value={{ loading, setLoading, report, setReport, reports, setReports, jobProgress, setJobProgress }}>
            {children}
        </InterviewContext.Provider>
    )
}