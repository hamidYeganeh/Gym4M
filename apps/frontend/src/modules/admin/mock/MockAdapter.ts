import MockAdapter from 'axios-mock-adapter'
import AxiosBase from '@/modules/admin/services/axios/AxiosBase'

export const mock = new MockAdapter(AxiosBase)
