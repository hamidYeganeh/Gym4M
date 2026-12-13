import classNames from '@/ecme/utils/classNames'
import type { CommonProps } from '@/ecme/@types/common'

export interface FrameLessGapProps extends CommonProps {
    contained?: boolean
}

const FrameLessGap = ({ children, className }: FrameLessGapProps) => {
    return <div className={classNames(className, 'p-6')}>{children}</div>
}

export default FrameLessGap
