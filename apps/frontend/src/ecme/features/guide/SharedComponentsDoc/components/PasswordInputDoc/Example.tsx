import PasswordInput from '@/ecme/components/shared/PasswordInput'

const Example = () => {
    return (
        <PasswordInput
            onVisibleChange={(visible) => {
                console.log(visible)
            }}
        />
    )
}

export default Example
