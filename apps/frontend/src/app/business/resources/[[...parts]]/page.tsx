import {notFound} from 'next/navigation'
import Resources from '@/features/resources/Resources'
import BusinessDashboard from '@/modules/business/BusinessDashboard'
import {categories} from '@repo/api/resources/resources.dto'
export default async function Page({params}:{params:Promise<{parts?:string[]}>}){

const path=(await params).parts?.join('/')??''
if(path&&!Object.hasOwn(categories,path))notFound()
return <BusinessDashboard><Resources portal="business" key={path} kind={path}/></BusinessDashboard>}
