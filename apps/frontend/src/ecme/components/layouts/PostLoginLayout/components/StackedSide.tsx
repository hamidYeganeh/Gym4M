import {StackedLayout} from '@/components/StackedLayout'
import StackedSideNav from '@/ecme/components/template/StackedSideNav'
import Header from '@/ecme/components/template/Header'
import MobileNav from '@/ecme/components/template/MobileNav'
import Search from '@/ecme/components/template/Search'
import Notification from '@/ecme/components/template/Notification'
import UserProfileDropdown from '@/ecme/components//template/UserProfileDropdown'
import SidePanel from '@/ecme/components//template/SidePanel'
import useResponsive from '@/ecme/utils/hooks/useResponsive'
import type { CommonProps } from '@/ecme/@types/common'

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