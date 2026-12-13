import { useState } from 'react'
import Button from '@repo/ui/kit/Button'
import NavToggle from '@/ecme/components/shared/NavToggle'

const Example = () => {
    const [collapsed, setCollapsed] = useState(false)

    return (
        <Button
            shape="circle"
            variant="plain"
            icon={<NavToggle toggled={collapsed} />}
            onClick={() => setCollapsed(!collapsed)}
        />
    )
}

export default Example
