import i18n from 'i18next'
import {initReactI18next} from 'react-i18next'
import dayjs from 'dayjs'
import 'dayjs/locale/fa'
import fa from '@/modules/admin/navigation.fa.json'
dayjs.locale('fa')
i18n.use(initReactI18next).init({
 resources:{fa:{translation:fa}},lng:'fa',supportedLngs:['fa'],fallbackLng:false,interpolation:{escapeValue:false}
})
export default i18n
