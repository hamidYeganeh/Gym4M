import Tooltip from '@repo/ui/kit/Tooltip'

const Basic = () => {
    return (
        <div>
            <Tooltip title="Tooltip message">
                <span className="cursor-pointer">Hover me</span>
            </Tooltip>
        </div>
    )
}

export default Basic
