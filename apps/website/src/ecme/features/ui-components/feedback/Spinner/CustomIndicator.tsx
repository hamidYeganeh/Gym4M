import Spinner from '@repo/ui/kit/Spinner'
import { ImSpinner9 } from 'react-icons/im'

const CustomIndicator = () => {
    return (
        <div>
            <Spinner size={40} indicator={ImSpinner9} />
        </div>
    )
}

export default CustomIndicator
