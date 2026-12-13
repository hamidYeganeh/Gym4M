import InputGroup from '@repo/ui/kit/InputGroup'
import Input from '@repo/ui/kit/Input'
import Button from '@repo/ui/kit/Button'

const Sizes = () => {
    return (
        <div>
            <InputGroup size="sm" className="mb-4">
                <InputGroup.Addon>@</InputGroup.Addon>
                <Input placeholder="Small Input" />
                <Button variant="solid">Submit</Button>
            </InputGroup>
            <InputGroup size="lg" className="mb-4">
                <InputGroup.Addon>@</InputGroup.Addon>
                <Input placeholder="Small Input" />
                <Button variant="solid">Submit</Button>
            </InputGroup>
        </div>
    )
}

export default Sizes
