import appConfig from '@/ecme/configs/app.config'
import { useAuth } from '@/ecme/auth'
import { Navigate } from 'react-router'

const { authenticatedEntryPath, unAuthenticatedEntryPath } = appConfig

const FallbackRoute = () => {

    const { authenticated } = useAuth()

    return (
        <Navigate replace to={ authenticated ? authenticatedEntryPath : unAuthenticatedEntryPath } />
    )
}

export default FallbackRoute