import Header from '@/components/template/Header'
import SidePanel from '@/modules/admin/components/template/SidePanel'
import UserProfileDropdown from '@/modules/admin/components/template/UserProfileDropdown'
import Notification from '@/modules/admin/components/template/Notification'
import HeaderLogo from '@/modules/admin/components/template/HeaderLogo'
import Search from '@/modules/admin/components/template/Search'
import MobileNav from '@/modules/admin/components/template/MobileNav'
import HorizontalNav from '@/modules/admin/components/template/HorizontalNav'
import LayoutBase from '@/components/template/LayoutBase'
import useResponsive from '@/hooks/useResponsive'
import { LAYOUT_TOP_BAR_CLASSIC } from '@/constants/theme.constant'
import type { CommonProps } from '@/@types/common'

const TopBarClassic = ({ children }: CommonProps) => {
    const { larger, smaller } = useResponsive()

    return (
        <LayoutBase
            type={LAYOUT_TOP_BAR_CLASSIC}
            className="app-layout-top-bar-classic flex flex-auto flex-col min-h-screen"
        >
            <div className="flex flex-auto min-w-0">
                <div className="flex flex-col flex-auto min-h-screen min-w-0 relative w-full">
                    <Header
                        container
                        className="shadow-sm dark:shadow-2xl"
                        headerStart={
                            <>
                                {smaller.lg && <MobileNav />}
                                <HeaderLogo />
                            </>
                        }
                        headerMiddle={<>{larger.lg && <HorizontalNav />}</>}
                        headerEnd={
                            <>
                                <Search />
                                <Notification />
                                <SidePanel />
                                <UserProfileDropdown hoverable={false} />
                            </>
                        }
                    />
                    {children}
                </div>
            </div>
        </LayoutBase>
    )
}

export default TopBarClassic
