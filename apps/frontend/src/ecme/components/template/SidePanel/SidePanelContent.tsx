import ThemeConfigurator from '@/ecme/components/template/ThemeConfigurator'
import type { ThemeConfiguratorProps } from '@/ecme/components/template/ThemeConfigurator'

export type SidePanelContentProps = ThemeConfiguratorProps

const SidePanelContent = (props: SidePanelContentProps) => {
    return <ThemeConfigurator {...props} />
}

export default SidePanelContent
