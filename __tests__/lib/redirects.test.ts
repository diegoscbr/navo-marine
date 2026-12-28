import nextConfig from '@/next.config'

it('keeps the old page addresses working', async () => {
  const redirects = await nextConfig.redirects!()
  const target = (source: string) =>
    redirects.find((redirect) => redirect.source === source)?.destination
  expect(target('/capabilities')).toBe('/regattas')
  expect(target('/products')).toBe('/products/atlas-2')
})
