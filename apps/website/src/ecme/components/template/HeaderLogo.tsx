import Logo from '@/ecme/components/template/Logo'
import { useThemeStore } from '@/ecme/store/themeStore'
import appConfig from '@/ecme/configs/app.config'
import { Link } from 'react-router'
import type { Mode } from '@/ecme/@types/theme'

const HeaderLogo = ({ mode }: { mode?: Mode }) => {
    const defaultMode = useThemeStore((state) => state.mode)

    return (
        <Link to={appConfig.authenticatedEntryPath}>
            <Logo
                imgClass="max-h-10"
                mode={mode || defaultMode}
                className="hidden lg:block"
            />
        </Link>
    )
}

export default HeaderLogo
