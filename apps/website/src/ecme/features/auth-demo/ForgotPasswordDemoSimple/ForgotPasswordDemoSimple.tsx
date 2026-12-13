import { ForgotPasswordBase } from '@/ecme/features/auth/ForgotPassword'
import Simple from '@/ecme/components/layouts/AuthLayout/Simple'

const ForgotPasswordDemoSimple = () => {
    return (
        <Simple>
            <ForgotPasswordBase signInUrl="/auth/sign-in-side" />
        </Simple>
    )
}

export default ForgotPasswordDemoSimple
