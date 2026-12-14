import type { MetadataRoute } from 'next';
import { baseRoutes } from '@/data/rawData';
import { fetchSiteContent } from '@/utils/websiteApi';
import { languages } from '@/translations';
import { alternates } from '@/utils/serverTranslations';
import { catalog, listingPath, propertyPath, available } from '@/utils/catalog';

// The multilingual routes and the static Purple Pearl catalogue were published
// together on this date. Advance it only on a significant shared content change.
const published = '2026-12-14';
type Revision = { updated_at?: string };
const lastEdit = (items: Revision[]) => items.reduce((latest, item) => {
	const value = item.updated_at;
	if (!value || !Number.isFinite(Date.parse(value))) return latest;
	const date = new Date(value).toISOString().slice(0, 10);
	return date > latest ? date : latest;
}, published);

export const dynamic = 'force-dynamic';
const sitemap = async (): Promise<MetadataRoute.Sitemap> => {
	const content = await fetchSiteContent();
	const pages = baseRoutes.filter(
		({ path }) =>
			(path !== '/guide-tanger' || content.guidePlaces.length > 0) &&
			(path !== '/evenement' || content.eventIdeas.length > 0),
	);
	const items = catalog(content.properties);
	const updates: Record<string, Revision[]> = {
		'/': [...content.testimonials, ...content.guidePlaces, ...items],
		'/evenement': content.eventIdeas,
		'/guide-tanger': content.guidePlaces,
		'/purple-pearl': content.purplePearlPlans,
	};
	for (const item of items) {
		const rateChange = { updated_at: item.rate_changed_on ?? undefined };
		const records = [item, ...item.photos, rateChange];
		updates['/'].push(rateChange);
		updates[propertyPath(item)] = records;
		const category = listingPath(item.transaction, item.property_type);
		(updates[category] ??= []).push(...records);
	}
	const listings = items.filter(available)
		.map((p) => ({ path: propertyPath(p), priority: 0.65, changeFrequency: 'weekly' as const }));
	return [...pages, ...listings].flatMap(({ path, changeFrequency, priority }) => {
		const lastModified = lastEdit([content.contact, ...(updates[path] ?? [])]);
		const urls = alternates(path);
		return languages.map(({ code }) => ({
			url: urls[code],
			alternates: { languages: urls },
			lastModified,
			changeFrequency,
			priority,
		}));
	});
};
export default sitemap;
