import SyntaxHighlighter from '@/ecme/components/shared/SyntaxHighlighter'

const Example = () => {
    return (
        <SyntaxHighlighter language="js">{`import acronym from '@/ecme/utils/acronym'

const name = acronym('Vickie Kim')

// output: 'VK'
`}</SyntaxHighlighter>
    )
}

export default Example
