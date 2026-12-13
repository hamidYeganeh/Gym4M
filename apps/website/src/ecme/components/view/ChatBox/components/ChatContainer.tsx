import type { ReactNode } from 'react'
import type { CommonProps } from '@/ecme/@types/common'
import classNames from '@/ecme/utils/classNames'

export interface ChatContainerProps extends CommonProps {
    header?: ReactNode
    input?: ReactNode
}

const ChatContainer = (props: ChatContainerProps) => {
    const { header, children, className, input } = props

    return (
        <div
            className={classNames(
                'h-full flex flex-col justify-between',
                className,
            )}
        >
            {header}
            {children}
            {input}
        </div>
    )
}

export default ChatContainer
