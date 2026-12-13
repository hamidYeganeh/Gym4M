import { useEffect } from 'react'
import { useThemeStore } from '@/ecme/store/themeStore'
import type { Direction } from '@/ecme/@types/theme'

function useDirection(): [
    direction: Direction,
    setDirection: (dir: Direction) => void,
] {
    const direction = useThemeStore((state) => state.direction)
    const setDirection = useThemeStore((state) => state.setDirection)

    useEffect(() => {
        const root = document.getElementById('ecme-admin')
        root?.setAttribute('dir', direction)
    }, [direction])

    return [direction, setDirection]
}

export default useDirection
