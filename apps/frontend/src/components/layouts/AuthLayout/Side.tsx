import Image from 'next/image'
import { cloneElement } from 'react'
import type { CommonProps } from '@/@types/common'

type SideProps = CommonProps

const Side = ({ children, ...rest }: SideProps) => {
    return (
        <div className="flex h-full p-4 sm:p-7 bg-gray-100 dark:bg-gray-950 gap-6">
            <div className="flex flex-col justify-center items-center flex-1 min-w-0 rounded-3xl bg-white dark:bg-gray-900 p-5 sm:p-8">
                <div className="w-full xl:max-w-[450px] px-0 sm:px-8 max-w-[380px]">
                    {children
                        ? cloneElement(children as React.ReactElement, {
                              ...rest,
                          })
                        : null}
                </div>
            </div>
            <div className="py-6 px-10 lg:flex flex-col flex-1 justify-between hidden rounded-3xl items-end relative max-w-[520px] 2xl:max-w-[720px]">
                <Image fill sizes="(min-width: 1536px) 720px, 520px"
                    src="/gym-auth.png" alt=""
                    className="object-cover rounded-3xl"
                />
            </div>
        </div>
    )
}

export default Side
