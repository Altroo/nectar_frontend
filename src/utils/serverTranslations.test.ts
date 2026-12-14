import { headers } from 'next/headers';
import { generateLocalizedMetadata } from '@/utils/serverTranslations';
import { baseRoutes } from '@/data/rawData';
jest.mock('next/headers', () => ({ headers: jest.fn() }));
it.each(['en', 'ar', 'es', 'fr', 'invalid'])('sets page-specific SEO for %s', async (code) => {
	process.env.NEXT_PUBLIC_SITE_URL = 'https://www.example.test';
	jest.mocked(headers).mockResolvedValue({ get: () => code } as unknown as Awaited<ReturnType<typeof headers>>);
	const pages = await Promise.all(baseRoutes.map((r) => generateLocalizedMetadata(r.path)));
	expect(new Set(pages.map((p) => p.description)).size).toBe(baseRoutes.length);
	for (const [i, page] of pages.entries()) {
		const url =
			'https://www.example.test' +
			(['fr', 'invalid'].includes(code)
				? baseRoutes[i].path
				: '/' + code + (baseRoutes[i].path === '/' ? '' : baseRoutes[i].path));
		expect(page.alternates?.canonical).toBe(url);
		expect(page.openGraph?.url).toBe(url);
		expect(page.openGraph?.images).toEqual([
			expect.objectContaining({ type:'image/jpeg', width:expect.any(Number), height:expect.any(Number) }),
		]);
		expect(page.description).toBeTruthy();
		expect(Object.keys(page.alternates?.languages ?? {})).toHaveLength(5);
	}
});
