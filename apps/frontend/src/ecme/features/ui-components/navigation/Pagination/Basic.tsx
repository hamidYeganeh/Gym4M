import Pagination from '@repo/ui/kit/Pagination'

const Basic = () => {
    const onPaginationChange = (page: number) => {
        console.log('onPaginationChange', page)
    }

    return (
        <div>
            <Pagination onChange={onPaginationChange} />
        </div>
    )
}

export default Basic
