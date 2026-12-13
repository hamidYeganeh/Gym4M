import DebounceInput from '@/ecme/components/shared/DebouceInput'

function Example() {
    const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
        window.alert(e.target.value)
    }

    return (
        <DebounceInput
            placeholder="Search..."
            wait={1000}
            onChange={handleSearch}
        />
    )
}

export default Example
