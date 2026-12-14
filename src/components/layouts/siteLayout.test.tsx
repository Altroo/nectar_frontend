import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LanguageSwitcher, LinkedFooter, MainHeader, PurpleHeader } from '@/components/layouts/siteLayout';
import { I18nProvider } from '@/contexts/languageContext';
import { fallbackContent } from '@/data/fallbackContent';
import { languageCookieName } from '@/translations';

jest.mock('next/navigation', () => ({
	usePathname: () => '/',
}));

describe('LanguageSwitcher', () => {
	beforeEach(() => {
		window.localStorage.clear();
		window.localStorage.setItem(languageCookieName, 'fr');
	});

	it('links to the same page in all four languages',()=>{
		render(<I18nProvider initialLanguage="fr" path="/vente-local"><LanguageSwitcher/></I18nProvider>);
		expect(screen.getByRole('link',{name:'FR'})).toHaveAttribute('aria-current','page');
		expect(screen.getByRole('link',{name:'AR'})).toHaveAttribute('href','/ar/vente-local');
	});
});

describe('site layout', () => {
	beforeEach(() => {
		window.localStorage.clear();
		window.localStorage.setItem(languageCookieName, 'fr');
	});

	it('opens and closes the main mobile navigation', async () => {
		const user = userEvent.setup();
		render(
			<I18nProvider initialLanguage="fr">
				<MainHeader />
			</I18nProvider>,
		);
		const toggle = screen.getByRole('button', { name: 'Ouvrir le menu' });

		await user.click(toggle);
		expect(toggle).toHaveAttribute('aria-expanded', 'true');
		await user.click(screen.getByRole('link', { name: 'Accueil' }));
		expect(toggle).toHaveAttribute('aria-expanded', 'false');
	});

	it('opens the Purple Pearl mobile navigation with its language switcher inside the menu', async () => {
		const user = userEvent.setup();
		render(
			<I18nProvider initialLanguage="fr">
				<PurpleHeader />
			</I18nProvider>,
		);
		const toggle = screen.getByRole('button', { name: 'Ouvrir le menu' });
		const menu = screen.getByRole('navigation', { name: 'Navigation principale' });

		expect(menu).toContainElement(screen.getByRole('link', { name: 'FR' }));
		await user.click(toggle);
		expect(toggle).toHaveAttribute('aria-expanded', 'true');
		await user.click(screen.getByRole('link', { name: 'Accueil' }));
		expect(toggle).toHaveAttribute('aria-expanded', 'false');
	});

	it('keeps the Arabic agency name in the navigation and footer', () => {
		render(
			<I18nProvider initialLanguage="ar">
				<MainHeader />
				<LinkedFooter contact={fallbackContent.contact} />
			</I18nProvider>,
		);
		expect(screen.getByAltText('شعار نكتار للعقار')).toBeInTheDocument();
		expect(screen.getByText('نكتار')).toBeInTheDocument();
		expect(screen.getByText('للعقار')).toBeInTheDocument();
	});

	it('renders localized contact and social links in the footer', () => {
		render(
			<I18nProvider initialLanguage="fr">
				<LinkedFooter contact={fallbackContent.contact} />
			</I18nProvider>,
		);

		expect(screen.getByText('06 75 59 92 56')).toHaveAttribute('href','tel:+212675599256');
		expect(screen.getByText('07 73 86 35 85')).toHaveAttribute('href','tel:+212773863585');
		expect(screen.getByRole('link', { name: /Instagram/i })).toHaveAttribute('target', '_blank');
	});
});
