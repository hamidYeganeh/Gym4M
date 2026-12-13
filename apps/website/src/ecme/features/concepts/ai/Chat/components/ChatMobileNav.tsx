import { useRef } from 'react'
import ToggleDrawer from '@/ecme/components/shared/ToggleDrawer'
import ChatSideNav from './ChatSideNav'
import useResponsive from '@/ecme/utils/hooks/useResponsive'
import type { ToggleDrawerRef } from '@/ecme/components/shared/ToggleDrawer'

const ChatMobileNav = () => {
    const drawerRef = useRef<ToggleDrawerRef>(null)

    const { smaller } = useResponsive()

    return (
        <>
            {smaller.xl && (
                <ToggleDrawer ref={drawerRef} bodyClass="p-0" closable={false}>
                    <ChatSideNav
                        className="border-0"
                        bodyClass="p-0"
                        onClick={() => drawerRef.current?.handleCloseDrawer()}
                    />
                </ToggleDrawer>
            )}
        </>
    )
}

export default ChatMobileNav
