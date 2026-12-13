import {lazy} from 'react'
import dashboardsRoute from '@/ecme/features/dashboards/routes'
import conceptsRoute from '@/ecme/features/concepts/routes'
import uiComponentsRoute from '@/ecme/features/ui-components/routes'
import authRoute from '@/ecme/features/auth/routes'
import authDemoRoute from '@/ecme/features/auth-demo/routes'
import guideRoute from '@/ecme/features/guide/routes'
import othersRoute from '@/ecme/features/others/routes'
import type { Routes } from '@/ecme/@types/routes'

export const publicRoutes: Routes = []

export const protectedRoutes: Routes = [
    {key:'users',path:'/users',authority:['admin'],component:lazy(()=>import('@/modules/admin/users/UsersList'))},
    {key:'users.roles',path:'/users/roles',authority:['admin'],component:lazy(()=>import('@/modules/admin/roles/RoleRequests'))},
    {key:'users.detail',path:'/users/:userId',authority:['admin'],component:lazy(()=>import('@/modules/admin/users/UserDetails'))},
    ...dashboardsRoute,
    ...conceptsRoute,
    ...uiComponentsRoute,
    ...authDemoRoute,
    ...authRoute.map((route) => ({
        ...route,
        path: '/examples/auth' + route.path,
        meta: { layout: 'blank' as const, pageContainerType: 'gutterless' as const, footer: false },
    })),
    ...guideRoute,
    ...othersRoute,
]
