import { filtersFrom, type Search } from '@/utils/catalog';
import type { Metadata } from 'next';
import { CommercialRentalPage } from '@/components/pages/listings/commercialRentalPage';
import { generateLocalizedMetadata } from '@/utils/serverTranslations';
import { fetchSiteContent } from '@/utils/websiteApi';
import '@/styles/commercial-rental.css';
import '@/styles/common.css';

export const generateMetadata = (): Promise<Metadata> => generateLocalizedMetadata('/location-local');

const Page = async ({ searchParams }: { searchParams: Promise<Search> }) => {
	const content = await fetchSiteContent();
	return (
		<CommercialRentalPage
			initialFilters={filtersFrom(await searchParams)}
			properties={content.properties.filter((p) => p.transaction === 'rent' && p.property_type === 'commercial')}
			contact={content.contact}
		/>
	);
};

export default Page;
