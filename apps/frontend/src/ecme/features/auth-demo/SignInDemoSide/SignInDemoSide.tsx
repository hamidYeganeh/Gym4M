import { SignInBase } from '@/ecme/features/auth/SignIn'
import Side from '@/ecme/components/layouts/AuthLayout/Side'

const SignInDemoSplit = () => {
    return (
        <Side>
            <SignInBase
                disableSubmit={true}
                signUpUrl="/auth/sign-up-side"
                forgetPasswordUrl="/auth/forgot-password-side"
            />
        </Side>
    )
}

export default SignInDemoSplit
