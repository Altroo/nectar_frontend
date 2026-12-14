import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { defaultLanguage, isLanguageCode, languages, localizedPageTitle, translate } from '@/translations';
import { copyFor } from '@/data/purplePearl';
import { localizedPath } from '@/utils/locale';
import { getSiteRoot } from '@/utils/routes';

export const requestLocale = async () => {
	const h = await headers();
	const code = h.get('x-nectar-language');
	return { language: isLanguageCode(code) ? code : defaultLanguage, path: h.get('x-nectar-path') || '/' };
};

export const alternates = (path: string) =>
	Object.fromEntries([
		...languages.map(({ code }) => [code, getSiteRoot() + localizedPath(code, path)]),
		['x-default', getSiteRoot() + path],
	]);

const images: Record<string, string> = {
	'/evenement': '/event-photos/share.jpg',
	'/vente-appartement': '/assets/share-sale.jpg',
	'/location-appartement': '/assets/share-rent.jpg',
	'/vente-local': '/assets/purple-pearl-building-new.jpg',
	'/location-local': '/assets/share-erasmus.jpg',
	'/guide-tanger': '/assets/share-guide.jpg',
	'/purple-pearl': '/assets/purple-pearl/share.jpg',
};

export const generateLocalizedMetadata = async (
	path: string,
	detail?: { title: string; description: string; image: string },
): Promise<Metadata> => {
	const { language } = await requestLocale();
	const l = copyFor(language);
	const descriptions: Record<string, string> = {
		'/': l(
			'Achetez, louez ou vendez un bien à Tanger avec Nectar Immobilière. Découvrez nos appartements, locaux commerciaux et programmes neufs.',
			'Find apartments, retail units and new developments in Tangier with Nectar. Arrange a viewing or discuss selling your property.',
			'Encuentre apartamentos, locales y obra nueva en Tánger con Nectar. Programe una visita o consulte la venta de su inmueble.',
			'اكتشف شقق ومحلات طنجة للبيع والكراء ومشاريعنا العقارية الجديدة مع نكتار للعقار. احجز موعدا لزيارة عقار.',
		),
		'/vente-appartement': translate(language, 'listing.pages.sale.apartment.2'),
		'/location-appartement': translate(language, 'listing.pages.rent.apartment.2'),
		'/vente-local': l(
			'Comparez les trois magasins avec mezzanine de Purple Pearl à Aouama, Tanger. Consultez les surfaces et les prix TTC de chaque lot.',
			'Compare the floor areas and tax-inclusive prices of three Purple Pearl retail units with mezzanines in Aouama, Tangier.',
			'Compare las superficies y los precios con impuestos de los tres locales con entreplanta de Purple Pearl en Aouama, Tánger.',
			'قارن مساحات وأثمنة ثلاثة محلات تجارية مع ميزانين بمشروع Purple Pearl بالعوامة في طنجة.',
		),
		'/location-local': l(
			'Découvrez les locaux à louer à Erasmus Tower sur la route de Malabata à Tanger. Comparez les surfaces et demandez une visite.',
			'Explore retail units for rent at Erasmus Tower on Malabata Road, Tangier. Compare areas and request a viewing.',
			'Descubra locales en alquiler en Erasmus Tower, en la carretera de Malabata de Tánger. Compare superficies y solicite una visita.',
			'اكتشف محلات إيراسموس تاور للكراء على طريق مالاباطا بطنجة. قارن المساحات واطلب زيارة.',
		),
		'/guide-tanger': l(
			'Explorez Tanger à travers ses musées, sa médina et ses monuments. Préparez votre balade culturelle avec le guide de Nectar.',
			'Plan a cultural walk through Tangier with Nectar’s guide to the medina, museums and historic landmarks.',
			'Prepare un paseo cultural por Tánger con nuestra guía de la medina, los museos y los monumentos históricos.',
			'خطط لجولة ثقافية في طنجة مع دليل نكتار للمدينة القديمة والمتاحف والمعالم التاريخية.',
		),
		'/evenement': translate(language, 'event.copy'),
		'/purple-pearl': l(
			'Résidence Purple Pearl à Aouama, Tanger. Parcourez les plans, les perspectives et les prix TTC des 30 appartements et des trois magasins.',
			'Explore Purple Pearl in Aouama, Tangier. See floor plans, interior renderings and prices including tax for 30 apartments and three retail units.',
			'Descubra Purple Pearl en Aouama, Tánger. Consulte los planos, las imágenes de interiores y los precios de 30 apartamentos y tres locales.',
			'اكتشف إقامة Purple Pearl بالعوامة في طنجة. تصفح التصاميم والصور الداخلية وأثمنة 30 شقة وثلاثة محلات.',
		),
	};
	const title = detail?.title || localizedPageTitle(language, path);
	const description = detail?.description || descriptions[path];
	const url = getSiteRoot() + localizedPath(language, path);
	const image = new URL(detail?.image || images[path] || '/assets/tanger-share.jpg', getSiteRoot()).href;
	return {
		title,
		description,
		alternates: { canonical: url, languages: alternates(path) },
		openGraph: {
			type: 'website',
			title,
			description,
			url,
			siteName: 'Nectar Immobilière',
			locale: { fr: 'fr_MA', ar: 'ar_MA', es: 'es_ES', en: 'en_US' }[language],
			images: [{
				url: image,
				alt: title,
				...(!detail?.image || detail.image === images['/vente-local'] ? {
					type: 'image/jpeg',
					width: image.endsWith('/purple-pearl-building-new.jpg') ? 925 : 1200,
					height: image.endsWith('/purple-pearl-building-new.jpg') ? 730 : 630,
				} : {}),
			}],
		},
		twitter: { card: 'summary_large_image', title, description, images: [image] },
	};
};
