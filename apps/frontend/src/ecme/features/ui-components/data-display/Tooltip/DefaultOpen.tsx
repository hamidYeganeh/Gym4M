import Tooltip from '@repo/ui/kit/Tooltip'

const DefaultOpen = () => {
    return (
        <div>
            <Tooltip title="Tooltip Message" isOpen={true} placement="right">
                <span>Default Open</span>
            </Tooltip>
        </div>
    )
}

export default DefaultOpen
