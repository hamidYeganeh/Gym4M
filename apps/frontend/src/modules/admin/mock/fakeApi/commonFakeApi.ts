import { mock } from '../MockAdapter'
import { notificationListData } from '../data/commonData'

mock.onGet(`/api/notification/list`).reply(() => {
    return [200, notificationListData]
})

mock.onGet(`/api/notification/count`).reply(() => {
    const unreadNotification = notificationListData.filter(
        (notification) => !notification.readed,
    )
    return [200, { count: unreadNotification.length }]
})
