import ThemeConfigurator from '@/modules/admin/components/template/ThemeConfigurator'
import type { ThemeConfiguratorProps } from '@/modules/admin/components/template/ThemeConfigurator'

export type SidePanelContentProps = ThemeConfiguratorProps

const SidePanelContent = (props: SidePanelContentProps) => {
    return <ThemeConfigurator {...props} />
}

export default SidePanelContent
