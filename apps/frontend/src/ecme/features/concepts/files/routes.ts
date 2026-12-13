import { lazy } from 'react'
import { CONCEPTS_PREFIX_PATH } from '@/ecme/constants/route.constant'
import { ADMIN, USER } from '@/ecme/constants/roles.constant'
import type { Routes } from '@/ecme/@types/routes'

const routes: Routes = [
    {
        key: 'concepts.fileManager',
        path: `${CONCEPTS_PREFIX_PATH}/file-manager`,
        component: lazy(() => import('@/ecme/features/concepts/files/FileManager')),
        authority: [ADMIN, USER],
        meta: {
            pageContainerType: 'contained',
            pageBackgroundType: 'plain',
        },
    },
]

export default routes
