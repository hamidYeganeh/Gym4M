import SideNav from '@/ecme/components/template/SideNav'
import Header from '@/ecme/components/template/Header'
import SideNavToggle from '@/ecme/components/template/SideNavToggle'
import MobileNav from '@/ecme/components/template/MobileNav'
import Search from '@/ecme/components/template/Search'
import LanguageSelector from '@/ecme/components/template/LanguageSelector'
import Notification from '@/ecme/components/template/Notification'
import UserProfileDropdown from '@/ecme/components//template/UserProfileDropdown'
import SidePanel from '@/ecme/components//template/SidePanel'
import LayoutBase from '@/ecme/components//template/LayoutBase'
import useResponsive from '@/ecme/utils/hooks/useResponsive'
import { LAYOUT_COLLAPSIBLE_SIDE } from '@/ecme/constants/theme.constant'
import type { CommonProps } from '@/ecme/@types/common'

const CollapsibleSide = ({ children }: CommonProps) => {
    const { larger, smaller } = useResponsive()

    return (
        <LayoutBase
            type={LAYOUT_COLLAPSIBLE_SIDE}
            className="app-layout-collapsible-side flex flex-auto flex-col"
        >
            <div className="flex flex-auto min-w-0">
                {larger.lg && <SideNav />}
                <div className="flex flex-col flex-auto min-h-screen min-w-0 relative w-full">
                    <Header
                        className="shadow-sm dark:shadow-2xl"
                        headerStart={
                            <>
                                {smaller.lg && <MobileNav />}
                                {larger.lg && <SideNavToggle />}
                                <Search />
                            </>
                        }
                        headerEnd={
                            <>
                                <LanguageSelector />
                                <Notification />
                                <SidePanel />
                                <UserProfileDropdown hoverable={false} />
                            </>
                        }
                    />
                    <div className="h-full flex flex-auto flex-col">
                        {children}
                    </div>
                </div>
            </div>
        </LayoutBase>
    )
}

export default CollapsibleSide
