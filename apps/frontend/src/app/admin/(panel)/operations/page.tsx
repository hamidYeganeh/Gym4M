import {requireUserManagement} from '@/modules/admin/auth/requireAdminSession'
import Operations from '@/modules/admin/operations/Operations'
export default async function Page(){await requireUserManagement();return <Operations/>}
