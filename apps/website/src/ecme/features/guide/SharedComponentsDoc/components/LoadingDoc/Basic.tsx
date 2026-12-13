import { useState } from 'react'
import Switcher from '@repo/ui/kit/Switcher'
import Loading from '@/ecme/components/shared/Loading'

const Basic = () => {
    const [isLoading, setIsLoading] = useState(true)

    return (
        <>
            <div className="flex items-center mb-4 gap-2">
                <span>Loading State: </span>
                <Switcher
                    checked={isLoading}
                    onChange={(checked) => setIsLoading(checked)}
                />
            </div>
            <Loading loading={isLoading}>
                <div className="text-center">Finish loading</div>
            </Loading>
        </>
    )
}

export default Basic
