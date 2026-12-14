import type { LanguageCode } from '@/translations';

export const unprefixed = (path: string) => path.replace(/^\/(ar|en|es)(?=\/|$)/, '') || '/';
export const localizedPath = (lang: LanguageCode, path: string) => {
	if (lang === 'fr') return path;
	return '/' + lang + (path === '/' ? '' : path.replace(/^\/(?=[?#])/, ''));
};
