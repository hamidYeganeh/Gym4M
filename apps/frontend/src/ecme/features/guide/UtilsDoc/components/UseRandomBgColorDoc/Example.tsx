import SyntaxHighlighter from '@/ecme/components/shared/SyntaxHighlighter'

const Example = () => {
    return (
        <SyntaxHighlighter language="js">{`import useRandomBgColor from '@/ecme/utils/hooks/useRandomBgColor';

const Example = ({ name }: { name: string }) => {
    const getBgColor = useRandomBgColor();

    return (
        <div className={getBgColor(name)}>
            {name}
        </div>
    );
};

export default Example
`}</SyntaxHighlighter>
    )
}

export default Example
