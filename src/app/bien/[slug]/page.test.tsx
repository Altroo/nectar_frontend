import { render, screen } from '@testing-library/react';
import PropertyDetail, { generateMetadata } from './page';
import { fallbackContent } from '@/data/fallbackContent';
import { fetchSiteContent } from '@/utils/websiteApi';
import { headers } from 'next/headers';
jest.mock('@/utils/websiteApi', () => ({ fetchSiteContent: jest.fn() }));
jest.mock('next/headers', () => ({ headers: jest.fn() }));
jest.mock('next/navigation', () => ({
	notFound: () => {
		throw Error('404');
	},
}));
beforeEach(() => {
	process.env.NEXT_PUBLIC_SITE_URL = 'https://nectar.ma';
	jest.mocked(headers).mockResolvedValue({ get: () => null } as unknown as Awaited<ReturnType<typeof headers>>);
	jest.mocked(fetchSiteContent).mockResolvedValue(fallbackContent);
});
it('exposes direct, localized URLs and a matching structured price', async () => {
	const props = { params: Promise.resolve({ slug: 'purple-pearl-m2' }) };
	const meta = await generateMetadata(props);
	expect(meta.alternates?.canonical).toBe('https://nectar.ma/bien/purple-pearl-m2');
	const { container } = render(await PropertyDetail(props));
	const data = JSON.parse(container.querySelector('script[type="application/ld+json"]')!.textContent!);
	expect(data.offers).toMatchObject({ price: 2821100, priceCurrency: 'MAD' });
	expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('M2');
	expect(container.querySelector('.cta')).toHaveAttribute('href', expect.stringContaining('M2'));
});
it('rejects unknown listings', async () => {
	await expect(PropertyDetail({ params: Promise.resolve({ slug: 'bad-id' }) })).rejects.toThrow('404');
});
