import ConfigProvider from '@repo/ui/kit/ConfigProvider'
import { themeConfig } from '@/modules/admin/configs/theme.config'
import useDarkMode from '@/modules/admin/hooks/useDarkMode'
import useThemeSchema from '@/modules/admin/hooks/useThemeSchema'
import useLocale from '@/modules/admin/hooks/useLocale'
import useDirection from '@/modules/admin/hooks/useDirection'
import { MODE_DARK, MODE_LIGHT } from '@/constants/theme.constant'
import type { CommonProps } from '@/@types/common'

const Theme = (props: CommonProps) => {
    useThemeSchema()
    const [isDarkMode] = useDarkMode()
    const [direction] = useDirection()

    const { locale } = useLocale()

    return (
        <ConfigProvider
            value={{
                locale: locale,
                ...themeConfig,
                direction,
                mode: isDarkMode ? MODE_DARK : MODE_LIGHT,
            }}
        >
            {props.children}
        </ConfigProvider>
    )
}

export default Theme
