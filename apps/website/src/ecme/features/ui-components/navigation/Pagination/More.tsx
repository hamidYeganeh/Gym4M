import Pagination from '@repo/ui/kit/Pagination'

const More = () => {
    return (
        <div>
            <div className="mb-4">
                <Pagination total={50} />
            </div>
            <div className="mb-4">
                <Pagination total={100} />
            </div>
        </div>
    )
}

export default More
