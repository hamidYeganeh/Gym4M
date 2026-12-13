import { lazy } from 'react'
import { CONCEPTS_PREFIX_PATH } from '@/ecme/constants/route.constant'
import { ADMIN, USER } from '@/ecme/constants/roles.constant'
import type { Routes } from '@/ecme/@types/routes'

const routes: Routes = [
    {
        key: 'concepts.ai.chat',
        path: `${CONCEPTS_PREFIX_PATH}/ai/chat`,
        component: lazy(() => import('@/ecme/features/concepts/ai/Chat')),
        authority: [ADMIN, USER],
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'concepts.ai.image',
        path: `${CONCEPTS_PREFIX_PATH}/ai/image`,
        component: lazy(() => import('@/ecme/features/concepts/ai/Image')),
        authority: [ADMIN, USER],
        meta: {
            pageContainerType: 'contained',
            pageBackgroundType: 'plain',
        },
    },
]

export default routes
