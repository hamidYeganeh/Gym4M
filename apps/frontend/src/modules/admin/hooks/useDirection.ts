import { useEffect } from 'react'
import { useThemeStore } from '@/modules/admin/store/themeStore'
import type { Direction } from '@/@types/theme'

function useDirection(): [
    direction: Direction,
    setDirection: (dir: Direction) => void,
] {
    const direction = useThemeStore((state) => state.direction)
    const setDirection = useThemeStore((state) => state.setDirection)

    useEffect(() => {
        const root = document.getElementById('portal')
        root?.setAttribute('dir', direction)
    }, [direction])

    return [direction, setDirection]
}

export default useDirection
