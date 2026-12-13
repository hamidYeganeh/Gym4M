import SideNav from '@/modules/admin/components/template/SideNav'
import Header from '@/components/template/Header'
import SideNavToggle from '@/modules/admin/components/template/SideNavToggle'
import MobileNav from '@/modules/admin/components/template/MobileNav'
import Search from '@/modules/admin/components/template/Search'
import Notification from '@/modules/admin/components/template/Notification'
import UserProfileDropdown from '@/modules/admin/components/template/UserProfileDropdown'
import SidePanel from '@/modules/admin/components/template/SidePanel'
import LayoutBase from '@/components/template/LayoutBase'
import useResponsive from '@/hooks/useResponsive'
import { LAYOUT_COLLAPSIBLE_SIDE } from '@/constants/theme.constant'
import type { CommonProps } from '@/@types/common'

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
