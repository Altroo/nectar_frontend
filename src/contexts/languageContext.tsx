'use client';

import { createContext, type ReactNode, useContext } from 'react';
import { defaultLanguage, languageDirection, languages, type LanguageCode, translate } from '@/translations';

const LanguageContext = createContext({ language: defaultLanguage as LanguageCode, path: '/' });
export const I18nProvider = ({
	children,
	initialLanguage = defaultLanguage,
	path = '/',
}: {
	children: ReactNode;
	initialLanguage?: LanguageCode;
	path?: string;
}) => <LanguageContext.Provider value={{ language: initialLanguage, path }}>{children}</LanguageContext.Provider>;
export const useLanguage = () => useContext(LanguageContext).language;
export const useTranslation = () => {
	const { language, path } = useContext(LanguageContext);
	return {
		language,
		path,
		dir: languageDirection(language),
		languages,
		t: (key: string, fallback = '', params?: Record<string, string | number>) =>
			translate(language, key, fallback, params),
	};
};
