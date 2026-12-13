import { ForgotPasswordBase } from '@/ecme/features/auth/ForgotPassword'
import Side from '@/ecme/components/layouts/AuthLayout/Side'

const ForgotPasswordDemoSide = () => {
    return (
        <Side>
            <ForgotPasswordBase signInUrl="/auth/sign-in-side" />
        </Side>
    )
}

export default ForgotPasswordDemoSide
