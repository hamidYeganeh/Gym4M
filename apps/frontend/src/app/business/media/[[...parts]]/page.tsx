import {notFound} from 'next/navigation'
import Media from '@/features/resources/Media'
import BusinessDashboard from '@/modules/business/BusinessDashboard'

export default async function Page({params}:{params:Promise<{parts?:string[]}>}){

const path=(await params).parts?.join('/')??''
if(path.includes('/'))notFound()
return <BusinessDashboard><Media portal="business" trash={path==='trash'} id={path==='trash'?undefined:path}/></BusinessDashboard>}
