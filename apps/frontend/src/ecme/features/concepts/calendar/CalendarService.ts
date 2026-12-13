import ApiService from '@/ecme/services/ApiService'

export async function apiGetCalendar<T>() {
    return ApiService.fetchDataWithAxios<T>({
        url: '/calendar',
        method: 'get',
    })
}
