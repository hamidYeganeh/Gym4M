import classNames from 'classnames'
import type { CommonProps } from '@/ecme/@types/common'

interface LogoProps extends CommonProps {
    type?: 'full' | 'streamline'
    mode?: 'light' | 'dark'
    imgClass?: string
    logoWidth?: number | string
}


const Logo = (props: LogoProps) => {
    const {
        className,
        imgClass,
        style,
        logoWidth = 'auto',
    } = props

    return (
        <div
            className={classNames('logo', className)}
            style={{
                ...style,
                ...{ width: logoWidth },
            }}
        >
            <img
                className={imgClass}
                src="/gym4me.png" width={44} height={44}
                alt="Gym4Me"
            />
        </div>
    )
}

export default Logo
