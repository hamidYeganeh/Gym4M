export default async function mdDynamicImporter({
    mdPath = '',
    mdName = '',
    mdPrefixPath = 'ui-components',
    mdType = 'ts',
}) {
    const parts = [mdType, mdPrefixPath, mdPath, mdName + '.md']
    return { default: '/ecme/markdown/' + parts.flatMap(part => part.split('/')).filter(Boolean).map(encodeURIComponent).join('/') }
}
