import Segment from '@repo/ui/kit/Segment'

const Disabled = () => {
    return (
        <Segment>
            <Segment.Item value="left">Left</Segment.Item>
            <Segment.Item disabled value="center">
                Center
            </Segment.Item>
            <Segment.Item value="right">Right</Segment.Item>
        </Segment>
    )
}

export default Disabled
