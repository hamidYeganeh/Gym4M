import appConfig from '@/ecme/configs/app.config'
import { REDIRECT_URL_KEY } from '@/ecme/constants/app.constant'
import { Navigate, Outlet } from 'react-router'
import { useAuth } from '@/ecme/auth'

const { unAuthenticatedEntryPath } = appConfig

const ProtectedRoute = () => {
    const { authenticated } = useAuth()

    const pathName = location.pathname

    const getPathName =
        pathName === '/' ? '' : `?${REDIRECT_URL_KEY}=${pathName}`

    if (!authenticated) {
        return (
            <Navigate
                replace
                to={`${unAuthenticatedEntryPath}${getPathName}`}
            />
        )
    }

    return <Outlet />
}

export default ProtectedRoute
