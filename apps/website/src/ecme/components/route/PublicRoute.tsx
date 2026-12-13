import { Navigate, Outlet } from 'react-router'
import appConfig from '@/ecme/configs/app.config'
import { useAuth } from '@/ecme/auth'

const { authenticatedEntryPath } = appConfig

const PublicRoute = () => {
    const { authenticated } = useAuth()

    return authenticated ? <Navigate to={authenticatedEntryPath} /> : <Outlet />
}

export default PublicRoute
