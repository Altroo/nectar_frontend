import type { MetadataRoute } from 'next';
import { baseRoutes } from '@/data/rawData';
import { fetchSiteContent } from '@/utils/websiteApi';
import { languages } from '@/translations';
import { alternates } from '@/utils/serverTranslations';
import { catalog, propertyPath, available } from '@/utils/catalog';

export const dynamic = 'force-dynamic';
const sitemap = async (): Promise<MetadataRoute.Sitemap> => {
	const content = await fetchSiteContent();
	const pages = baseRoutes.filter(
		({ path }) =>
			(path !== '/guide-tanger' || content.guidePlaces.length > 0) &&
			(path !== '/evenement' || content.eventIdeas.length > 0),
	);
	const listings = catalog(content.properties)
		.filter(available)
		.map((p) => ({ path: propertyPath(p), priority: 0.65, changeFrequency: 'weekly' as const }));
	return [...pages, ...listings].flatMap(({ path, changeFrequency, priority }) => {
		const urls = alternates(path);
		return languages.map(({ code }) => ({
			url: urls[code],
			alternates: { languages: urls },
			changeFrequency,
			priority,
		}));
	});
};
export default sitemap;
