import { requestLocale } from '@/utils/serverTranslations';
import { localizedPath } from '@/utils/locale';
import { redirect } from 'next/navigation';

const CataloguePage = async () => {
	const { language } = await requestLocale();
	redirect(localizedPath(language, '/vente-appartement'));
};

export default CataloguePage;
