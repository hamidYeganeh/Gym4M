import HorizontalMenuContent from './HorizontalMenuContent'
import { useRouteKeyStore } from '@/ecme/store/routeKeyStore'
import { useAuth } from '@/ecme/auth'
import appConfig from '@/ecme/configs/app.config'
import navigationConfig from '@/ecme/configs/navigation.config'

const HorizontalNav = ({
    translationSetup = appConfig.activeNavTranslation,
}: {
    translationSetup?: boolean
}) => {
    const currentRouteKey = useRouteKeyStore((state) => state.currentRouteKey)

    const userAuthority = useAuth().user.authority

    return (
        <HorizontalMenuContent
            navigationTree={navigationConfig}
            routeKey={currentRouteKey}
            userAuthority={userAuthority || []}
            translationSetup={translationSetup}
        />
    )
}

export default HorizontalNav
