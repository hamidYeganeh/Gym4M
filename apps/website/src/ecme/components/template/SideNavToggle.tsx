import withHeaderItem from '@/ecme/utils/hoc/withHeaderItem'
import { useThemeStore } from '@/ecme/store/themeStore'
import useResponsive from '@/ecme/utils/hooks/useResponsive'
import NavToggle from '@/ecme/components/shared/NavToggle'
import type { CommonProps } from '@/ecme/@types/common'

const _SideNavToggle = ({ className }: CommonProps) => {
    const { layout, setSideNavCollapse } = useThemeStore((state) => state)

    const sideNavCollapse = layout.sideNavCollapse

    const { larger } = useResponsive()

    const onCollapse = () => {
        setSideNavCollapse(!sideNavCollapse)
    }

    return (
        <>
            {larger.md && (
                <div className={className} role="button" onClick={onCollapse}>
                    <NavToggle className="text-2xl" toggled={sideNavCollapse} />
                </div>
            )}
        </>
    )
}

const SideNavToggle = withHeaderItem(_SideNavToggle)

export default SideNavToggle
