import Notification from '@repo/ui/kit/Notification'
import Button from '@repo/ui/kit/Button'
import toast from '@repo/ui/kit/toast'
import { themeConfig } from '@/modules/admin/configs/theme.config'
import { useThemeStore } from '@/modules/admin/store/themeStore'

const CopyButton = () => {
    const theme = useThemeStore((state) => state)

    const handleCopy = () => {
        const config = {
            ...themeConfig,
            ...theme,
            layout: {
                type: theme.layout.type,
                sideNavCollapse: theme.layout.sideNavCollapse,
            },
            panelExpand: false,
        }

        navigator.clipboard.writeText(`
            
export const themeConfig: ThemeConfig = ${JSON.stringify(config, null, 2)}
`)

        toast.push(
            <Notification title="Copy Success" type="success">
                {`Please replace themeConfig in 'src/configs/theme.config.ts'`}
            </Notification>,
            {
                placement: 'top-center',
            },
        )
    }

    return (
        <Button block variant="solid" onClick={handleCopy}>
            Copy config
        </Button>
    )
}

export default CopyButton
