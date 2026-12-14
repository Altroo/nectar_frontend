import { cache } from 'react';
import { notFound } from 'next/navigation';
import { MainHeader, LinkedFooter } from '@/components/layouts/siteLayout';
import { PropertyCard } from '@/components/pages/listings/listingPage';
import { fetchSiteContent } from '@/utils/websiteApi';
import { available, catalog, listingPath, propertyPath } from '@/utils/catalog';
import { localizedPath } from '@/utils/locale';
import { requestLocale, generateLocalizedMetadata } from '@/utils/serverTranslations';
import { localizeProperty, localizedPageTitle, translate } from '@/translations';
import { copyFor } from '@/data/purplePearl';
import { getSiteRoot } from '@/utils/routes';
import '@/styles/listing.css';
import '@/styles/apartment-card-overlay.css';
import '@/styles/common.css';

type Props = { params: Promise<{ slug: string }> };
const readListing = cache(async (slug: string) => {
	const [{ language }, content] = await Promise.all([requestLocale(), fetchSiteContent()]);
	const path = '/bien/' + slug;
	const row = catalog(content.properties).find((p) => propertyPath(p) === path);
	if (!row) notFound();
	const property = localizeProperty(language, row);
	return { language, property, contact: content.contact, path };
});
export async function generateMetadata({ params }: Props) {
	const { property, path, language } = await readListing((await params).slug);
	const kind = translate(language, property.transaction === 'sale' ? 'nav.sale' : 'nav.rent');
	const metadata = await generateLocalizedMetadata(path, {
		title: property.title + ' · ' + kind + ' | Nectar',
		description: [property.title, property.description, property.price, property.price_note]
			.filter(Boolean)
			.join(' · '),
		image: property.image,
	});
	return available(property) ? metadata : { ...metadata, robots: { index: false, follow: true } };
}

export default async function PropertyDetail({ params }: Props) {
	const { language, property, contact, path } = await readListing((await params).slug);
	const back = listingPath(property.transaction, property.property_type);
	const l = copyFor(language);
	const json = {
		'@context': 'https://schema.org',
		'@type': 'RealEstateListing',
		url: getSiteRoot() + localizedPath(language, path),
		name: property.title,
		inLanguage: language,
		description: property.description,
		image: property.image ? new URL(property.image, getSiteRoot()).href : undefined,
		mainEntity: {
			'@type': property.property_type === 'apartment' ? 'Apartment' : 'Place',
			name: property.title,
			address: { '@type': 'PostalAddress', addressLocality: 'Tanger', addressCountry: 'MA' },
			numberOfBedrooms: property.bedrooms ?? undefined,
			floorSize: property.surface_total
				? { '@type': 'QuantitativeValue', value: property.surface_total, unitCode: 'MTK' }
				: undefined,
		},
		offers: property.lot?.price !== undefined ? { '@type': 'Offer', price: property.lot.price, priceCurrency: 'MAD' } : undefined,
	};
	return (
		<>
			<MainHeader />
			<main className="listing-detail">
				<script
					type="application/ld+json"
					dangerouslySetInnerHTML={{ __html: JSON.stringify(json).replace(/</g, '\\u003c') }}
				/>
				<a href={localizedPath(language, back)}>{localizedPageTitle(language, back).split(' - ')[0]}</a>
				<h1>{property.title}</h1>
				{property.is_rented && <p>{l('Loué', 'Rented', 'Alquilado', 'تم كراؤه')}</p>}
				<PropertyCard property={property} detail />
				{property.lot && (
					<p>
						{property.address} ·{' '}
						{l(
							'Plans et perspectives non contractuels. Mobilier non compris.',
							'Plans and renderings are illustrative only. Furniture is excluded.',
							'Planos e imágenes orientativos. Mobiliario no incluido.',
							'التصاميم والصور توضيحية وغير تعاقدية. الأثاث غير مشمول.',
						)}
					</p>
				)}
			</main>
			<LinkedFooter contact={contact} />
		</>
	);
}
