import Switcher from '@repo/ui/kit/Switcher'

const Disabled = () => {
    return (
        <div>
            <div className="mb-4">
                <Switcher disabled />
            </div>
            <div className="mb-4">
                <Switcher disabled defaultChecked />
            </div>
        </div>
    )
}

export default Disabled
