import { useEffect } from 'react'
import { THEME_ENUM } from '@/ecme/constants/theme.constant'
import { useThemeStore } from '@/ecme/store/themeStore'
import type { Mode } from '@/ecme/@types/theme'

function useDarkMode(): [
    isEnabled: boolean,
    onModeChange: (mode: Mode) => void,
] {
    const mode = useThemeStore((state) => state.mode)
    const setMode = useThemeStore((state) => state.setMode)

    const { MODE_DARK, MODE_LIGHT } = THEME_ENUM

    const isEnabled = mode === MODE_DARK

    const onModeChange = (mode: Mode) => {
        setMode(mode)
    }

    useEffect(() => {
        const root = document.documentElement
        const hadDark = root.classList.contains(MODE_DARK)
        const hadLight = root.classList.contains(MODE_LIGHT)
        root.classList.toggle(MODE_DARK, isEnabled)
        root.classList.toggle(MODE_LIGHT, !isEnabled)
        return () => {
            root.classList.toggle(MODE_DARK, hadDark)
            root.classList.toggle(MODE_LIGHT, hadLight)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isEnabled])

    return [isEnabled, onModeChange]
}

export default useDarkMode
