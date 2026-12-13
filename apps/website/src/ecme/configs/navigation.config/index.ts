import dashboardsNavigationConfig from '@/ecme/features/dashboards/navigation'
import uiComponentNavigationConfig from '@/ecme/features/ui-components/navigation'
import conceptsNavigationConfig from '@/ecme/features/concepts/navigation'
import authNavigationConfig from '@/ecme/features/auth-demo/navigation'
import othersNavigationConfig from '@/ecme/features/others/navigation'
import guideNavigationConfig from '@/ecme/features/guide/navigation'
import type { NavigationTree } from '@/ecme/@types/navigation'

const navigationConfig: NavigationTree[] = [
    ...dashboardsNavigationConfig,
    ...conceptsNavigationConfig,
    ...uiComponentNavigationConfig,
    ...authNavigationConfig,
    ...othersNavigationConfig,
    ...guideNavigationConfig,
]

export default navigationConfig
