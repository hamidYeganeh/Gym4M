import { ResetPasswordBase } from '@/ecme/features/auth/ResetPassword'
import Simple from '@/ecme/components/layouts/AuthLayout/Simple'

const ResetPasswordDemoSimple = () => {
    return (
        <Simple>
            <ResetPasswordBase signInUrl="/auth/sign-in-simple" />
        </Simple>
    )
}

export default ResetPasswordDemoSimple
