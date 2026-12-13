import {useEffect} from 'react'
import {useTheme} from 'next-themes'
import {useThemeStore} from '@/modules/admin/store/themeStore'
import type {Mode} from '@/@types/theme'
export default function useDarkMode():[boolean,(mode:Mode)=>void]{
 const {resolvedTheme,setTheme}=useTheme()
 const setMode=useThemeStore(state=>state.setMode)
 const dark=resolvedTheme!=='light'
 useEffect(()=>{setMode(dark?'dark':'light')},[dark,setMode])
 return [dark,setTheme]
}