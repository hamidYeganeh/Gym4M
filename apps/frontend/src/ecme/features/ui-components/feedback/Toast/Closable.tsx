import toast from '@repo/ui/kit/toast'
import Button from '@repo/ui/kit/Button'
import Notification from '@repo/ui/kit/Notification'

const Closable = () => {
    const toastNotification = (
        <Notification closable title="Mesasge">
            The fat cat sat on the mat bat away with paws annoy owner.
        </Notification>
    )

    function openNotification() {
        toast.push(toastNotification)
    }

    return (
        <div>
            <Button onClick={openNotification}>Show toast</Button>
        </div>
    )
}

export default Closable
