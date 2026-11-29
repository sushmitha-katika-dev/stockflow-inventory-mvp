import { createContext, useContext, useState } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
    const [token, setToken] = useState(
        () => localStorage.getItem('stockflow_token')
    )

    async function login(email, password) {
        const response = await api.post('/auth/login', { email, password })
        const accessToken = response.data.accessToken

        localStorage.setItem('stockflow_token', accessToken)
        setToken(accessToken)
    }

    const register = async (payload) => {
        const response = await api.post('/auth/register', payload)
        return response.data
    }


    function logout() {
        localStorage.removeItem('stockflow_token')
        setToken(null)
    }

    return (
        <AuthContext.Provider
            value={{ token, isAuthenticated: Boolean(token), login, register, logout }}
        >
            {children}
        </AuthContext.Provider>
    )
}

// Keep useAuth co-located with AuthProvider without breaking Vite Fast Refresh
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
    return useContext(AuthContext)
}