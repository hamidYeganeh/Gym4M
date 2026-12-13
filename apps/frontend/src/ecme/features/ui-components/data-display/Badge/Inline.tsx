import Badge from '@repo/ui/kit/Badge'

const Inline = () => {
    return (
        <div className="flex items-center">
            <Badge className="mr-4" />
            <Badge className="mr-4" content={9} />
            <Badge className="mr-4" content={99} />
            <Badge content={'New'} />
        </div>
    )
}

export default Inline
