import { ResetPasswordBase } from '@/ecme/features/auth/ResetPassword'
import Side from '@/ecme/components/layouts/AuthLayout/Side'

const ResetPasswordDemoSide = () => {
    return (
        <Side>
            <ResetPasswordBase signInUrl="/auth/sign-in-side" />
        </Side>
    )
}

export default ResetPasswordDemoSide
