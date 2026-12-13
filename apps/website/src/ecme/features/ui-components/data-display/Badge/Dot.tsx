import Avatar from '@repo/ui/kit/Avatar'
import Badge from '@repo/ui/kit/Badge'
import { HiOutlineUser } from 'react-icons/hi'

const Dot = () => {
    return (
        <div className="flex">
            <Badge className="mr-4">
                <Avatar icon={<HiOutlineUser />} />
            </Badge>
        </div>
    )
}

export default Dot
