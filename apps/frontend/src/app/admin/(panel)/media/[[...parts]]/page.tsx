import {notFound} from 'next/navigation'
import Media from '@/features/resources/Media'
import {requireUserManagement} from '@/modules/admin/auth/requireAdminSession'

export default async function Page({params}:{params:Promise<{parts?:string[]}>}){
await requireUserManagement()
const path=(await params).parts?.join('/')??''
if(path.includes('/'))notFound()
return <Media portal="admin" trash={path==='trash'} id={path==='trash'?undefined:path}/>}
