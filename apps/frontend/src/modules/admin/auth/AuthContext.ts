import { createContext } from 'react'
import type { User } from '@/@types/auth'

type AdminSession = {
    user: User
    signOut: () => Promise<void>
}

export default createContext<AdminSession | undefined>(undefined)
