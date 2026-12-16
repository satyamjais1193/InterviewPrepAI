import { useAuth } from "../hooks/useAuth";
import Loader from '../../../components/Loader'
import { Navigate } from "react-router";
import React from 'react'

const Protected = ({children}) => {
    const { loading,user } = useAuth()


    if(loading){
        return <Loader message='Loading' />
    }

    if(!user){
        return <Navigate to={'/login'} />
    }
    
    return children
}

export default Protected