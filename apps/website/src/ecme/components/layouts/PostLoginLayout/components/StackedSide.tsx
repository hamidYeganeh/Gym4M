import StackedSideNav from '@/ecme/components/template/StackedSideNav'
import Header from '@/ecme/components/template/Header'
import MobileNav from '@/ecme/components/template/MobileNav'
import Search from '@/ecme/components/template/Search'
import LanguageSelector from '@/ecme/components/template/LanguageSelector'
import Notification from '@/ecme/components/template/Notification'
import UserProfileDropdown from '@/ecme/components//template/UserProfileDropdown'
import SidePanel from '@/ecme/components//template/SidePanel'
import LayoutBase from '@/ecme/components//template/LayoutBase'
import useResponsive from '@/ecme/utils/hooks/useResponsive'
import { LAYOUT_STACKED_SIDE } from '@/ecme/constants/theme.constant'
import type { CommonProps } from '@/ecme/@types/common'

const StackedSide = ({ children }: CommonProps) => {
    const { larger, smaller } = useResponsive()

    return (
        <LayoutBase
            type={LAYOUT_STACKED_SIDE}
            className="app-layout-stacked-side flex flex-auto flex-col"
        >
            <div className="flex flex-auto min-w-0">
                {larger.lg && <StackedSideNav />}
                <div className="flex flex-col flex-auto min-h-screen min-w-0 relative w-full">
                    <Header
                        className="shadow-sm dark:shadow-2xl"
                        headerStart={
                            <>
                                {smaller.lg && <MobileNav />}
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

export default StackedSide
