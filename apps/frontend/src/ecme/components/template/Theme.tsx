import ConfigProvider from '@repo/ui/kit/ConfigProvider'
import { themeConfig } from '@/ecme/configs/theme.config'
import useDarkMode from '@/ecme/utils/hooks/useDarkMode'
import useThemeSchema from '@/ecme/utils/hooks/useThemeSchema'
import useLocale from '@/ecme/utils/hooks/useLocale'
import useDirection from '@/ecme/utils/hooks/useDirection'
import { MODE_DARK, MODE_LIGHT } from '@/ecme/constants/theme.constant'
import type { CommonProps } from '@/ecme/@types/common'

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
