import MockAdapter from 'axios-mock-adapter'
import AxiosBase from '@/ecme/services/axios/AxiosBase'

export const mock = new MockAdapter(AxiosBase)
