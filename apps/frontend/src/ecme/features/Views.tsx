import { Suspense } from 'react'
import Loading from '@/ecme/components/shared/Loading'
import AllRoutes from '@/ecme/components/route/AllRoutes'
import { useLocation } from 'react-router'
import type { LayoutType } from '@/ecme/@types/theme'

interface ViewsProps {
    pageContainerType?: 'default' | 'gutterless' | 'contained'
    layout?: LayoutType
}

const Views = (props: ViewsProps) => {
    const location = useLocation()

    return (
        <Suspense
            key={location.key}
            fallback={<Loading loading={true} className="w-full" />}
        >
            <AllRoutes {...props} />
        </Suspense>
    )
}

export default Views
