import { catalog, filtersFrom, type Search } from '@/utils/catalog';
import type { Metadata } from 'next';
import { ListingPage } from '@/components/pages/listings/listingPage';
import { generateLocalizedMetadata } from '@/utils/serverTranslations';
import { fetchSiteContent } from '@/utils/websiteApi';
import '@/styles/listing.css';
import '@/styles/apartment-card-overlay.css';
import '@/styles/common.css';

export const generateMetadata = (): Promise<Metadata> => generateLocalizedMetadata('/vente-appartement');

const Page = async ({ searchParams }: { searchParams: Promise<Search> }) => {
	const content = await fetchSiteContent();
	return (
		<ListingPage
			transaction="sale"
			propertyType="apartment"
			title="Appartements à vendre à Tanger"
			kicker="Vente · Appartement"
			description="Découvrez nos appartements à vendre à Tanger."
			sectionTitle="Biens disponibles"
			sectionDescription="Trouvez le bien qui correspond à vos critères de quartier, de surface et de budget."
			initialFilters={filtersFrom(await searchParams)}
			properties={catalog(content.properties).filter(
				(p) => p.transaction === 'sale' && p.property_type === 'apartment',
			)}
			contact={content.contact}
		/>
	);
};

export default Page;
