import { lazy } from 'react'
import { CONCEPTS_PREFIX_PATH } from '@/ecme/constants/route.constant'
import { ADMIN, USER } from '@/ecme/constants/roles.constant'
import type { Routes } from '@/ecme/@types/routes'

const routes: Routes = [
    {
        key: 'concepts.mail',
        path: `${CONCEPTS_PREFIX_PATH}/mail`,
        component: lazy(() => import('@/ecme/features/concepts/mail/Mail')),
        authority: [ADMIN, USER],
        meta: {
            pageContainerType: 'contained',
        },
    },
]

export default routes
