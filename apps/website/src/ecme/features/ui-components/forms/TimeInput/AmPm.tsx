import TimeInput from '@repo/ui/kit/TimeInput'

const AmPm = () => {
    return <TimeInput format="12" defaultValue={new Date()} />
}

export default AmPm
