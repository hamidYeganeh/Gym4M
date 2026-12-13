import { SignUpBase } from '@/ecme/features/auth/SignUp'
import Split from '@/ecme/components/layouts/AuthLayout/Split'

const SignUpDemoSplit = () => {
    return (
        <Split>
            <SignUpBase disableSubmit={true} signInUrl="/auth/sign-in-split" />
        </Split>
    )
}

export default SignUpDemoSplit
