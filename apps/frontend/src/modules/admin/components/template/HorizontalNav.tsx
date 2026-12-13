import HorizontalMenuContent from './HorizontalMenuContent'
import { useActiveMenu } from '@/modules/admin/hooks/useActiveMenu'
import { useAuth } from '@/modules/admin/auth'
import appConfig from '@/modules/admin/configs/app.config'
import navigationConfig from '@/modules/admin/configs/navigation.config'

const HorizontalNav = ({
    translationSetup = appConfig.activeNavTranslation,
}: {
    translationSetup?: boolean
}) => {
    const currentRouteKey = useActiveMenu()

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
