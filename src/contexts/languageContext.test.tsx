import { render, screen } from '@testing-library/react';
import { I18nProvider, useTranslation } from '@/contexts/languageContext';
import { languageCookieName } from '@/translations';

function Consumer() {
	const { language, dir, t } = useTranslation();
	return (
		<span lang={language} dir={dir}>
			{t('nav.home')}
		</span>
	);
}
it('uses the requested URL language even when storage says otherwise', () => {
	localStorage.setItem(languageCookieName, 'en');
	render(
		<I18nProvider initialLanguage="es">
			<Consumer />
		</I18nProvider>,
	);
	expect(screen.getByText('Inicio')).toHaveAttribute('lang', 'es');
});
it('uses RTL for Arabic', () => {
	const { container } = render(
		<I18nProvider initialLanguage="ar">
			<Consumer />
		</I18nProvider>,
	);
	expect(container.firstElementChild).toHaveAttribute('dir', 'rtl');
});
