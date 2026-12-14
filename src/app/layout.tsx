import type { Metadata } from 'next';
import { requestLocale } from '@/utils/serverTranslations';
import '@fontsource-variable/manrope/wght.css';
import '@fontsource-variable/noto-sans-arabic/wght.css';
import type { ReactNode } from 'react';
import GoogleAnalytics from '@/components/analytics/googleAnalytics';
import { I18nProvider } from '@/contexts/languageContext';
import { languageDirection } from '@/translations';
import { agency, contactEmail } from '@/data/rawData';
import { getSiteRoot } from '@/utils/routes';
import './globals.css';

export const metadata: Metadata = {
	metadataBase: new URL(getSiteRoot()),
	icons: {
		icon: [{ url: '/favicon.png?v=nectar-logo', type: 'image/png' }],
		shortcut: ['/favicon.png?v=nectar-logo'],
		apple: [{ url: '/apple-touch-icon.png?v=nectar-logo', sizes: '180x180', type: 'image/png' }],
	},
	robots: {
		index: true,
		follow: true,
	},
};

const RootLayout = async ({ children }: Readonly<{ children: ReactNode }>) => {
	const { language, path } = await requestLocale();

	return (
		<html lang={language} dir={languageDirection(language)}>
			<body dir={languageDirection(language)} className={language === 'ar' ? 'is-rtl' : undefined}>
				<script
					type="application/ld+json"
					dangerouslySetInnerHTML={{
						__html: JSON.stringify({
							'@context': 'https://schema.org',
							'@type': 'RealEstateAgent',
							name: 'Nectar Immobilière',
							url: getSiteRoot(),
							address: { '@type': 'PostalAddress', streetAddress: agency.street, postalCode: '90000', addressLocality: 'Tanger', addressCountry: 'MA' },
							geo: agency.geo,
							hasMap: agency.profile,
							openingHours: agency.openingHours,
							telephone: '+212773863585',
							email: contactEmail,
							logo: getSiteRoot() + '/assets/nectar-logo-navbar.png',
						}).replace(/</g, '\\u003c'),
					}}
				/>
				<GoogleAnalytics measurementId={process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID} />
				<I18nProvider initialLanguage={language} path={path}>
					{children}
				</I18nProvider>
			</body>
		</html>
	);
};

export default RootLayout;
