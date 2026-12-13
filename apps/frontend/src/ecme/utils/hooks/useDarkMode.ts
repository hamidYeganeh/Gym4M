import {useEffect} from 'react'
import {useTheme} from 'next-themes'
import {useThemeStore} from '@/ecme/store/themeStore'
import type {Mode} from '@/ecme/@types/theme'
export default function useDarkMode():[boolean,(mode:Mode)=>void]{
 const {resolvedTheme,setTheme}=useTheme()
 const setMode=useThemeStore(state=>state.setMode)
 const dark=resolvedTheme!=='light'
 useEffect(()=>{setMode(dark?'dark':'light')},[dark,setMode])
 return [dark,setTheme]
}