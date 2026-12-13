import Dropdown from '@repo/ui/kit/Dropdown'
import EllipsisButton from '@/ecme/components/shared/EllipsisButton'

const dropdownList = [
    { label: 'Add Flag', value: 'addFlag' },
    { label: 'Move', value: 'move' },
    { label: 'Setting', value: 'projectSetting' },
]

const Example = () => {
    return (
        <Dropdown renderTitle={<EllipsisButton />}>
            {dropdownList.map((item) => (
                <Dropdown.Item key={item.value} eventKey={item.value}>
                    <span>{item.label}</span>
                </Dropdown.Item>
            ))}
        </Dropdown>
    )
}

export default Example
