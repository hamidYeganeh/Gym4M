import Radio from '@repo/ui/kit/Radio'

const Disabled = () => {
    return (
        <div>
            <Radio disabled className="mr-4">
                Disabled Radio
            </Radio>
            <Radio disabled checked>
                Disabled Checked Radio
            </Radio>
            <div className="mt-4">
                <Radio.Group disabled value={'Apple'}>
                    <Radio value={'Apple'}>Apple</Radio>
                    <Radio value={'Banana'}>Banana</Radio>
                    <Radio value={'Cherry'}>Cherry</Radio>
                </Radio.Group>
            </div>
        </div>
    )
}

export default Disabled
