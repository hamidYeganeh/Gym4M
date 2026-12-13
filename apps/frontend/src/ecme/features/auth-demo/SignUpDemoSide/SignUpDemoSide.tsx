import { SignUpBase } from '@/ecme/features/auth/SignUp'
import Side from '@/ecme/components/layouts/AuthLayout/Side'

const SignUpDemoSide = () => {
    return (
        <Side>
            <SignUpBase disableSubmit={true} signInUrl="/auth/sign-in-side" />
        </Side>
    )
}

export default SignUpDemoSide
