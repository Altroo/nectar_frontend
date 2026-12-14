import { MainHeader } from '@/components/layouts/siteLayout';
import { requestLocale } from '@/utils/serverTranslations';
import { localizedPath } from '@/utils/locale';
import { copyFor } from '@/data/purplePearl';
import { translate } from '@/translations';
import '@/styles/common.css';

export default async function NotFound() {
	const { language } = await requestLocale();
	return (
		<>
			<MainHeader />
			<main className="missing-page">
				<p>404</p>
				<h1>{copyFor(language)('Page introuvable', 'Page not found', 'Página no encontrada', 'الصفحة غير موجودة')}</h1>
				<a href={localizedPath(language, '/')}>{translate(language, 'nav.home')}</a>
			</main>
		</>
	);
}
