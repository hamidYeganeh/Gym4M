import { SignUpBase } from '@/ecme/features/auth/SignUp'
import Simple from '@/ecme/components/layouts/AuthLayout/Simple'

const SignUpDemoSimple = () => {
    return (
        <Simple>
            <SignUpBase disableSubmit={true} signInUrl="/auth/sign-in-simple" />
        </Simple>
    )
}

export default SignUpDemoSimple
