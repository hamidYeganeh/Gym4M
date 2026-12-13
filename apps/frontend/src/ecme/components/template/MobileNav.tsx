import { useState, Suspense, lazy } from 'react'
import classNames from 'classnames'
import Drawer from '@repo/ui/kit/Drawer'
import NavToggle from '@/ecme/components/shared/NavToggle'
import { DIR_RTL } from '@/ecme/constants/theme.constant'
import withHeaderItem, { WithHeaderItemProps } from '@/ecme/utils/hoc/withHeaderItem'
import navigationConfig from '@/ecme/configs/navigation.config'
import appConfig from '@/ecme/configs/app.config'
import { useThemeStore } from '@/ecme/store/themeStore'
import { useRouteKeyStore } from '@/ecme/store/routeKeyStore'
import { useAuth } from '@/ecme/auth'

const VerticalMenuContent = lazy(
    () => import('@/ecme/components/template/VerticalMenuContent'),
)

type MobileNavToggleProps = {
    toggled?: boolean
}

type MobileNavProps = {
    translationSetup?: boolean
}

const MobileNavToggle = withHeaderItem<
    MobileNavToggleProps & WithHeaderItemProps
>(NavToggle)

const MobileNav = ({
    translationSetup = appConfig.activeNavTranslation,
}: MobileNavProps) => {
    const [isOpen, setIsOpen] = useState(false)

    const handleOpenDrawer = () => {
        setIsOpen(true)
    }

    const handleDrawerClose = () => {
        setIsOpen(false)
    }

    const direction = useThemeStore((state) => state.direction)
    const currentRouteKey = useRouteKeyStore((state) => state.currentRouteKey)

    const userAuthority = useAuth().user.authority

    return (
        <>
            <div className="text-2xl" onClick={handleOpenDrawer}>
                <MobileNavToggle toggled={isOpen} />
            </div>
            <Drawer
                title="Navigation"
                isOpen={isOpen}
                bodyClass={classNames('p-0')}
                width={330}
                placement={direction === DIR_RTL ? 'right' : 'left'}
                onClose={handleDrawerClose}
                onRequestClose={handleDrawerClose}
            >
                <Suspense fallback={<></>}>
                    {isOpen && (
                        <VerticalMenuContent
                            collapsed={false}
                            navigationTree={navigationConfig}
                            routeKey={currentRouteKey}
                            userAuthority={userAuthority as string[]}
                            direction={direction}
                            translationSetup={translationSetup}
                            onMenuItemClick={handleDrawerClose}
                        />
                    )}
                </Suspense>
            </Drawer>
        </>
    )
}

export default MobileNav
