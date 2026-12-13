import { useState } from 'react'
import Switcher from '@repo/ui/kit/Switcher'
import Alert from '@repo/ui/kit/Alert'
import Loading from '@/ecme/components/shared/Loading'

const Cover = () => {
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
            <Loading loading={isLoading} type="cover">
                <Alert showIcon type="info" title="Alert!">
                    Additional description and information about copywriting.
                </Alert>
            </Loading>
        </>
    )
}

export default Cover
