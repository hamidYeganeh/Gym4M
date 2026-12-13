import { initializeApp } from 'firebase/app'
import firebaseConfig from '@/ecme/configs/firebase.config'

const FirebaseApp = initializeApp(firebaseConfig)

export default FirebaseApp
