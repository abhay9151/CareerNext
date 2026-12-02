import { useEffect, useRef, useState } from "react"
import { AuthContext } from "./AuthContext"
import { getMe } from "./services/auth.api"

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)
    const sessionRequest = useRef(null)

    useEffect(() => {
        let isMounted = true
        sessionRequest.current ??= getMe()

        sessionRequest.current
            .then(data => {
                if (isMounted) setUser(data.user)
            })
            .catch(error => {
                if (error.response?.status !== 401) {
                    console.error("Unable to restore the login session:", error)
                }
                if (isMounted) setUser(null)
            })
            .finally(() => {
                if (isMounted) setLoading(false)
            })

        return () => {
            isMounted = false
        }
    }, [])

    return (
        <AuthContext.Provider value={{ user, setUser, loading, setLoading }}>
            {children}
        </AuthContext.Provider>
    )
}