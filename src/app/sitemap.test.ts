import sitemap from '@/app/sitemap';
import { fallbackContent } from '@/data/fallbackContent';
import { fetchSiteContent } from '@/utils/websiteApi';

jest.mock('@/utils/websiteApi', () => ({
	fetchSiteContent: jest.fn(),
}));

const fetchSiteContentMock = jest.mocked(fetchSiteContent);

describe('sitemap metadata', () => {
	beforeEach(() => {
		process.env.NEXT_PUBLIC_SITE_URL = 'https://www.example.test/';
	});

	afterEach(() => {
		jest.clearAllMocks();
		delete process.env.NEXT_PUBLIC_SITE_URL;
	});

	it('includes dynamic public sections when content exists', async () => {
		fetchSiteContentMock.mockResolvedValue(fallbackContent);

		const routes = await sitemap();

		expect(routes.map((route) => route.url)).toEqual(
			expect.arrayContaining([
				'https://www.example.test/',
				'https://www.example.test/guide-tanger',
				'https://www.example.test/evenement',
				'https://www.example.test/purple-pearl',
			]),
		);
	});

	it('includes rate changes without changing unrelated categories', async () => {
		const item = fallbackContent.properties.find(p => p.transaction === 'rent' && !p.is_sold)!;
		fetchSiteContentMock.mockResolvedValue({ ...fallbackContent, properties: [{...item, rate_changed_on: '2027-01-03'}] });
		const routes = await sitemap();
		expect(routes.filter(r => r.lastModified === '2027-01-03')).toHaveLength(12);
		expect(routes.find(r => r.url.endsWith('/en/location-appartement'))?.lastModified).toBe('2027-01-03');
		expect(routes.find(r => r.url.endsWith('/en/vente-appartement'))?.lastModified).toBe('2026-12-14');
	});

	it('removes empty optional sections', async () => {
		fetchSiteContentMock.mockResolvedValue({
			...fallbackContent,
			guidePlaces: [],
			eventIdeas: [],
			purplePearlPlans: [],
		});

		const routes = await sitemap();
		const urls = routes.map((route) => route.url);

		expect(urls).not.toContain('https://www.example.test/guide-tanger');
		expect(urls).not.toContain('https://www.example.test/evenement');
		expect(urls).toContain('https://www.example.test/purple-pearl');
		expect(urls).toContain('https://www.example.test/ar/bien/purple-pearl-a30');
		expect(routes.every(route => route.lastModified === '2026-12-14')).toBe(true);
	});

	it('changes the relevant listings and category only when photos change', async () => {
		const item = fallbackContent.properties.find(p => p.title.includes('302'))!;
		fetchSiteContentMock.mockResolvedValue({
			...fallbackContent,
			properties: [{ ...item, photos: [{...item.photos[0], updated_at: '2027-01-02T14:00:00Z'}] }],
		});
		const routes = await sitemap();
		expect(routes.filter(r => r.lastModified === '2027-01-02')).toHaveLength(8);
		expect(routes.find(r => r.url.endsWith('/es/vente-appartement'))?.lastModified).toBe('2027-01-02');
		expect(routes.find(r => r.url.endsWith('/guide-tanger'))?.lastModified).toBe('2026-12-14');
		expect(await sitemap()).toEqual(routes);
	});
});
