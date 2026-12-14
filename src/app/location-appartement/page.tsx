import { filtersFrom, type Search } from '@/utils/catalog';
import type { Metadata } from 'next';
import { ListingPage } from '@/components/pages/listings/listingPage';
import { generateLocalizedMetadata } from '@/utils/serverTranslations';
import { fetchSiteContent } from '@/utils/websiteApi';
import '@/styles/listing.css';
import '@/styles/apartment-card-overlay.css';
import '@/styles/common.css';

export const generateMetadata = (): Promise<Metadata> => generateLocalizedMetadata('/location-appartement');

const Page = async ({ searchParams }: { searchParams: Promise<Search> }) => {
	const content = await fetchSiteContent();
	return (
		<ListingPage
			transaction="rent"
			propertyType="apartment"
			title="Appartements à louer à Tanger"
			kicker="Location · Appartement"
			description="Découvrez nos appartements à louer à Tanger. Tarif par nuit sur demande."
			sectionTitle="Appartements disponibles à la location"
			sectionDescription="Utilisez les filtres pour trouver rapidement un appartement par résidence ou nombre de chambres."
			initialFilters={filtersFrom(await searchParams)}
			properties={content.properties.filter((p) => p.transaction === 'rent' && p.property_type === 'apartment')}
			contact={content.contact}
		/>
	);
};

export default Page;
