import authRoute from '@/ecme/features/auth/routes'
import { useLocation } from 'react-router'
import AuthLayout from './AuthLayout'
import type { CommonProps } from '@/ecme/@types/common'

const PreLoginLayout = ({ children }: CommonProps) => {
    const location = useLocation()

    const { pathname } = location

    const isAuthPath = authRoute.some((route) => route.path === pathname)

    return (
        <div className="flex flex-auto flex-col h-[100vh]">
            {isAuthPath ? <AuthLayout>{children}</AuthLayout> : children}
        </div>
    )
}

export default PreLoginLayout
