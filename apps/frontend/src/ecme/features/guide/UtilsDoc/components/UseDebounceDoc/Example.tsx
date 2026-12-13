import SyntaxHighlighter from '@/ecme/components/shared/SyntaxHighlighter'

const Example = () => {
    return (
        <SyntaxHighlighter language="js">{`import { useState, useCallback } from 'react'
import Input from '@repo/ui/kit/Input'
import useDebounce from '@/ecme/utils/hooks/useDebounce'
import type { ChangeEvent } from 'react'

const Example = () => {
    const [query, setQuery] = useState('')

    const handleSearch = (input: string) => {
        console.log('Searching for:', input)
    };

    const debouncedSearch = useDebounce(handleSearch, 300);

    const handleChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
        const value = event.target.value
        setQuery(value)
        debouncedSearch(value)
    }, [debouncedSearch])

    return (
        <Input 
            type="text"
            value={query}
            onChange={handleChange}
            placeholder="Search..."
        />
    );
};

export default Example
`}</SyntaxHighlighter>
    )
}

export default Example
