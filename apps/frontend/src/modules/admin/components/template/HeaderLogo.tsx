import Logo from '@/modules/admin/components/template/Logo'
import { useThemeStore } from '@/modules/admin/store/themeStore'
import appConfig from '@/modules/admin/configs/app.config'
import Link from 'next/link'
import type { Mode } from '@/@types/theme'

const HeaderLogo = ({ mode }: { mode?: Mode }) => {
    const defaultMode = useThemeStore((state) => state.mode)

    return (
        <Link href={appConfig.authenticatedEntryPath}>
            <Logo
                imgClass="max-h-10"
                mode={mode || defaultMode}
                className="hidden lg:block"
            />
        </Link>
    )
}

export default HeaderLogo
