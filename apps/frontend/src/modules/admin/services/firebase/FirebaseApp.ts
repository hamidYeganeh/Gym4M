import { initializeApp } from 'firebase/app'
import firebaseConfig from '@/modules/admin/configs/firebase.config'

const FirebaseApp = initializeApp(firebaseConfig)

export default FirebaseApp
