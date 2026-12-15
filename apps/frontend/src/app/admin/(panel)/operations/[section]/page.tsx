import {notFound} from 'next/navigation'
import {requireUserManagement} from '@/modules/admin/auth/requireAdminSession'
import Operations from '@/modules/admin/operations/Operations'
export default async function Page({params}:{params:Promise<{section:string}>}){await requireUserManagement();const {section}=await params;if(!['access','roles','activity','settings'].includes(section))notFound();return <Operations section={section}/>}
