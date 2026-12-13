import { useState } from 'react'
import Input from '@repo/ui/kit/Input'
import Button from '@repo/ui/kit/Button'
import { HiExclamationCircle } from 'react-icons/hi'

const Invalid = () => {
    const [invalid, setInvalid] = useState(false)

    return (
        <div>
            <div className="mb-4">
                <Input
                    invalid={invalid}
                    placeholder="Invalid input"
                    suffix={
                        invalid ? (
                            <HiExclamationCircle className="text-red-500 text-xl" />
                        ) : null
                    }
                />
            </div>
            <div className="mb-4">
                <Input
                    textArea
                    invalid={invalid}
                    placeholder="Invalid text area"
                />
            </div>
            <Button variant="solid" onClick={() => setInvalid(!invalid)}>
                Set {invalid ? 'Valid' : 'Invalid'}
            </Button>
        </div>
    )
}

export default Invalid
