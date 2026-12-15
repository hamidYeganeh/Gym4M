import {notFound} from 'next/navigation'
import Resources from '@/features/resources/Resources'
import {requireUserManagement} from '@/modules/admin/auth/requireAdminSession'
import {categories} from '@repo/api/resources/resources.dto'
export default async function Page({params}:{params:Promise<{parts?:string[]}>}){
await requireUserManagement()
const path=(await params).parts?.join('/')??''
if(path&&!Object.hasOwn(categories,path))notFound()
return <Resources portal="admin" key={path} kind={path}/>}
