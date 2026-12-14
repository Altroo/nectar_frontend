import { generateLocalizedMetadata } from '@/utils/serverTranslations';
import type { Search } from '@/utils/catalog';
import { HomePage } from '@/components/pages/home/homePage';
import { fetchSiteContent } from '@/utils/websiteApi';
import '@/styles/home.css';
import '@/styles/common.css';

export const generateMetadata = () => generateLocalizedMetadata('/');
const Page = async ({ searchParams }: { searchParams: Promise<Search> }) => {
	const { ref, project, type } = await searchParams;
	const { testimonials, guidePlaces, properties, contact } = await fetchSiteContent();
	const content = {
		testimonials,
		guidePlaces,
		contact,
		properties: properties.map(({ district, transaction, property_type, is_sold, is_rented, nightly_rate }) => ({
			district,
			transaction,
			property_type,
			is_sold,
			is_rented,
			nightly_rate,
		})),
	};
	return (
		<HomePage
			content={content}
			reference={typeof ref === 'string' ? ref.slice(0, 140) : ''}
			project={typeof project === 'string' ? project : ''}
			propertyType={typeof type === 'string' ? type : ''}
		/>
	);
};

export default Page;
