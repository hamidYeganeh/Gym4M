import Header from '@/ecme/components/template/Header'
import SidePanel from '@/ecme/components/template/SidePanel'
import UserProfileDropdown from '@/ecme/components//template/UserProfileDropdown'
import LanguageSelector from '@/ecme/components/template/LanguageSelector'
import Notification from '@/ecme/components/template/Notification'
import HeaderLogo from '@/ecme/components/template/HeaderLogo'
import Search from '@/ecme/components/template/Search'
import MobileNav from '@/ecme/components/template/MobileNav'
import HorizontalNav from '@/ecme/components/template/HorizontalNav'
import LayoutBase from '@/ecme/components//template/LayoutBase'
import useResponsive from '@/ecme/utils/hooks/useResponsive'
import { LAYOUT_TOP_BAR_CLASSIC } from '@/ecme/constants/theme.constant'
import type { CommonProps } from '@/ecme/@types/common'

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
                                <LanguageSelector />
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
