import Alert from '@repo/ui/kit/Alert'
import toast from '@repo/ui/kit/toast'
import Button from '@repo/ui/kit/Button'

const AlertToast = () => {
    function blockAlert() {
        toast.push(
            <Alert
                showIcon
                closable
                type="success"
                className="dark:bg-gray-700"
            >
                Success
            </Alert>,
            {
                offsetX: 0,
                offsetY: 0,
                transitionType: 'fade',
                block: true,
            },
        )
    }

    return (
        <div>
            <Button className="mr-2" onClick={blockAlert}>
                Show Alert
            </Button>
        </div>
    )
}

export default AlertToast
