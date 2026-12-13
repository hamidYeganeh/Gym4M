import Steps from '@repo/ui/kit/Steps'

const Error = () => {
    return (
        <div>
            <Steps current={1} status="error">
                <Steps.Item title="Login" />
                <Steps.Item title="Order Placed" />
                <Steps.Item title="In Review" />
                <Steps.Item title="Approved" />
            </Steps>
        </div>
    )
}

export default Error
