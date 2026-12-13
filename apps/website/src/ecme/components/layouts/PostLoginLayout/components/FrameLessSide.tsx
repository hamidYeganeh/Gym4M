import SideNav from '@/ecme/components/template/SideNav'
import Header from '@/ecme/components/template/Header'
import FrameLessGap from '@/ecme/components/template/FrameLessGap'
import SideNavToggle from '@/ecme/components/template/SideNavToggle'
import MobileNav from '@/ecme/components/template/MobileNav'
import Search from '@/ecme/components/template/Search'
import LanguageSelector from '@/ecme/components/template/LanguageSelector'
import Notification from '@/ecme/components/template/Notification'
import UserProfileDropdown from '@/ecme/components//template/UserProfileDropdown'
import SidePanel from '@/ecme/components//template/SidePanel'
import LayoutBase from '@/ecme/components//template/LayoutBase'
import classNames from '@/ecme/utils/classNames'
import useScrollTop from '@/ecme/utils/hooks/useScrollTop'
import useResponsive from '@/ecme/utils/hooks/useResponsive'
import { LAYOUT_FRAMELESS_SIDE } from '@/ecme/constants/theme.constant'
import type { CommonProps } from '@/ecme/@types/common'
import type { FooterPageContainerType } from '@/ecme/components/template/Footer'

const FrameLessSide = ({ children }: CommonProps) => {
    const { isSticky } = useScrollTop()

    const { larger, smaller } = useResponsive()

    return (
        <LayoutBase
            adaptiveCardActive
            type={LAYOUT_FRAMELESS_SIDE}
            className="app-layout-frameless-side flex flex-auto flex-col bg-gray-950"
            pageContainerReassemble={({
                pageContainerType,
                pageBackgroundType,
                pageContainerGutterClass,
                children,
                footer,
                header,
                defaultClass,
                pageContainerDefaultClass,
                PageContainerBody,
                PageContainerFooter,
                PageContainerHeader,
            }) => (
                <div
                    className={classNames(
                        defaultClass,
                        'rounded-2xl',
                        pageBackgroundType === 'plain' &&
                            'bg-white dark:bg-gray-900',
                    )}
                >
                    <main className="h-full">
                        <div
                            className={classNames(
                                pageContainerDefaultClass,
                                pageContainerType !== 'gutterless' &&
                                    pageContainerGutterClass,
                                pageContainerType === 'contained' &&
                                    'container mx-auto',
                                !footer && 'pb-0 sm:pb-0 md:pb-0',
                            )}
                        >
                            <PageContainerHeader
                                {...header}
                                gutterLess={pageContainerType === 'gutterless'}
                            />
                            <PageContainerBody
                                pageContainerType={pageContainerType}
                            >
                                {children}
                            </PageContainerBody>
                        </div>
                    </main>
                    <PageContainerFooter
                        footer={footer}
                        pageContainerType={
                            pageContainerType as FooterPageContainerType
                        }
                    />
                </div>
            )}
        >
            <div className="flex flex-auto min-w-0">
                {larger.lg && (
                    <SideNav
                        background={false}
                        className={classNames('contrast-dark pt-6')}
                        contentClass="h-[calc(100vh-8rem)]"
                        mode="dark"
                    />
                )}
                <FrameLessGap className="min-h-screen min-w-0 relative w-full">
                    <div className="bg-white dark:bg-gray-900 flex flex-col flex-1 h-full rounded-2xl">
                        <Header
                            className={classNames(
                                'rounded-t-2xl dark:bg-gray-900',
                                isSticky && 'shadow-sm rounded-none!',
                            )}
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
                </FrameLessGap>
            </div>
        </LayoutBase>
    )
}

export default FrameLessSide
