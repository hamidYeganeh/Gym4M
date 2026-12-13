import { ResetPasswordBase } from '@/ecme/features/auth/ResetPassword'
import Split from '@/ecme/components/layouts/AuthLayout/Split'

const ResetPasswordDemoSplit = () => {
    return (
        <Split>
            <ResetPasswordBase signInUrl="/auth/sign-in-split" />
        </Split>
    )
}

export default ResetPasswordDemoSplit
