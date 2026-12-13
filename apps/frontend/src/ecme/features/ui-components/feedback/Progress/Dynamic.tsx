import { useState, useCallback } from 'react'
import Progress from '@repo/ui/kit/Progress'
import Button from '@repo/ui/kit/Button'
import InputGroup from '@repo/ui/kit/InputGroup'
import { HiPlus, HiMinus } from 'react-icons/hi'

const Dynamic = () => {
    const [percentage, setPercentage] = useState(20)

    const onIncrease = useCallback(() => {
        let value = percentage + 10
        if (value > 100) {
            value = 100
        }
        setPercentage(value)
    }, [percentage])

    const onDecrease = useCallback(() => {
        let value = percentage - 10
        if (value < 0) {
            value = 0
        }
        setPercentage(value)
    }, [percentage])

    return (
        <div>
            <InputGroup size="sm">
                <Button icon={<HiMinus />} onClick={onDecrease} />
                <Button icon={<HiPlus />} onClick={onIncrease} />
            </InputGroup>
            <div className="mt-4 flex items-center">
                <Progress className="mx-0 md:mx-4" percent={percentage} />
                <Progress variant="circle" percent={percentage} />
            </div>
        </div>
    )
}

export default Dynamic
