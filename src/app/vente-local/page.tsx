import { catalog, filtersFrom, type Search } from '@/utils/catalog';
import type { Metadata } from 'next';
import { ListingPage } from '@/components/pages/listings/listingPage';
import { generateLocalizedMetadata } from '@/utils/serverTranslations';
import { fetchSiteContent } from '@/utils/websiteApi';
import '@/styles/listing.css';
import '@/styles/apartment-card-overlay.css';
import '@/styles/common.css';

export const generateMetadata = (): Promise<Metadata> => generateLocalizedMetadata('/vente-local');

const Page = async ({ searchParams }: { searchParams: Promise<Search> }) => {
	const content = await fetchSiteContent();
	return (
		<ListingPage
			transaction="sale"
			propertyType="commercial"
			title="Locaux à vendre à Tanger"
			kicker="Vente · Local commercial"
			description="Découvrez nos locaux commerciaux à vendre à Tanger."
			sectionTitle="Biens disponibles"
			sectionDescription="Trouvez le bien qui correspond à vos critères de quartier, de surface et de budget."
			initialFilters={filtersFrom(await searchParams)}
			properties={catalog(content.properties).filter(
				(p) => p.transaction === 'sale' && p.property_type === 'commercial',
			)}
			contact={content.contact}
		/>
	);
};

export default Page;
