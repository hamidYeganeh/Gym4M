import DatePicker from '@repo/ui/kit/DatePicker'
import 'dayjs/locale/ko'

const Localization = () => {
    return <DatePicker locale="ko" defaultValue={new Date()} inputFormat="LL" />
}

export default Localization
