import {StackedLayout} from '@/components/StackedLayout'
import StackedSideNav from '@/modules/admin/components/template/StackedSideNav'
import Header from '@/components/template/Header'
import MobileNav from '@/modules/admin/components/template/MobileNav'
import Search from '@/modules/admin/components/template/Search'
import Notification from '@/modules/admin/components/template/Notification'
import UserProfileDropdown from '@/modules/admin/components/template/UserProfileDropdown'
import SidePanel from '@/modules/admin/components/template/SidePanel'
import useResponsive from '@/hooks/useResponsive'
import type { CommonProps } from '@/@types/common'

const StackedSide = ({ children }: CommonProps) => {
    const { larger, smaller } = useResponsive()

return <StackedLayout navigation={larger.lg && <StackedSideNav/>} header={<Header
                        className="shadow-sm dark:shadow-2xl"
                        headerStart={
                            <>
                                {smaller.lg && <MobileNav />}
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
                    />}>{children}</StackedLayout>
}
export default StackedSide