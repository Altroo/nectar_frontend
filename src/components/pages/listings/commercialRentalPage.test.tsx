import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { CommercialRentalPage } from '@/components/pages/listings/commercialRentalPage';
import { fallbackContent } from '@/data/fallbackContent';

let mockLanguage = 'fr';

jest.mock('@/components/layouts/siteLayout', () => ({
	MainHeader: () => <header>Header</header>,
	LinkedFooter: () => <footer>Footer</footer>,
}));

jest.mock('@/contexts/languageContext', () => ({
	useTranslation: () => ({
		language: mockLanguage,
		t: (key: string, fallback = '') => fallback || key,
	}),
}));

describe('CommercialRentalPage', () => {
	const commercialProperties = fallbackContent.properties.filter((property) => property.transaction === 'rent' && property.property_type === 'commercial');

	beforeEach(() => {
		window.localStorage.clear();
		mockLanguage = 'fr';
		Object.defineProperty(HTMLElement.prototype, 'scrollBy', { configurable: true, value: jest.fn() });
	});

	it('restores favorites before enabling hearts and persists changes before leaving', async () => {
		const key = 'nectar-location-local-favorites';
		const property = commercialProperties[0];
		window.localStorage.setItem(key, JSON.stringify([property.id]));
		const { container } = render(<CommercialRentalPage properties={[property]} contact={fallbackContent.contact} />);
		const heart = container.querySelector('.cr-favorite')!;
		expect(heart).toBeDisabled();
		await waitFor(() => expect(heart).toBeEnabled());
		expect(heart).toHaveAttribute('aria-pressed', 'true');
		fireEvent.click(heart);
		expect(window.localStorage.getItem(key)).toBe('[]');
		fireEvent.click(heart);
		expect(window.localStorage.getItem(key)).toBe(JSON.stringify([property.id]));
		window.localStorage.removeItem(key);
		fireEvent(window, new StorageEvent('storage', { key }));
		expect(heart).toHaveAttribute('aria-pressed', 'false');
	});

	it('localizes the surface filter and carousel direction in Arabic', () => {
		mockLanguage = 'ar';
		const { container } = render(<CommercialRentalPage properties={commercialProperties} contact={fallbackContent.contact} />);
		expect(screen.getByRole('option', { name: /200\s*م²/ })).toBeInTheDocument();
		expect(container.querySelector('.cr-carousel-arrow--left')).toHaveAccessibleName('عرض المحلات التالية');
		expect(container.querySelector('.cr-carousel-arrow--right')).toHaveAccessibleName('عرض المحلات السابقة');
	});

	it('filters commercial units by search text', () => {
		render(<CommercialRentalPage properties={commercialProperties} contact={fallbackContent.contact} />);

		expect(screen.getByText('Locaux disponibles')).toBeInTheDocument();
		fireEvent.change(screen.getByPlaceholderText(/Ex\s: Local A1, Local B3/), {
			target: { value: 'missing unit' },
		});
		expect(screen.getByText('Aucun local ne correspond aux filtres sélectionnés.')).toBeInTheDocument();
	});

	it('filters by rental category independently of the building block', () => {
		render(<CommercialRentalPage properties={commercialProperties} contact={fallbackContent.contact} />);
		fireEvent.change(screen.getByLabelText('Catégorie locative'), { target: { value: 'A' } });
		expect(screen.getAllByRole('article').filter((card) => card.classList.contains('cr-property-card')).map((card) => card.querySelector('h3')?.textContent)).toEqual([
			'Local A1', 'Local A2', 'Local A3', 'Local A4', 'Local B1', 'Local B2', 'Local B3',
		]);
		fireEvent.change(screen.getByLabelText('Surface minimum'), { target: { value: '400' } });
		expect(screen.getAllByRole('article').filter((card) => card.classList.contains('cr-property-card')).map((card) => card.querySelector('h3')?.textContent)).toEqual(['Local B3']);
	});

	it('shows the revised measurements and supplied size classification', () => {
		const property = commercialProperties.find((property) => property.unit_number === 'B7')!;
		render(<CommercialRentalPage properties={[property]} contact={fallbackContent.contact} />);
		expect(screen.getByText('351 m²')).toBeInTheDocument();
		expect(screen.getByText('163 m²')).toBeInTheDocument();
		expect(screen.getByText('188 m²')).toBeInTheDocument();
		expect(screen.getByText('257 m²')).toBeInTheDocument();
		expect(screen.getByText('Grande')).toBeInTheDocument();
	});

	it.each(['A1', 'A5', 'B2'])('shows %s as available and opens its gallery', (unitNumber) => {
		const property = commercialProperties.find((property) => property.unit_number === unitNumber)!;
		render(<CommercialRentalPage properties={[property]} contact={fallbackContent.contact} />);

		expect(screen.getByText('À louer')).toBeInTheDocument();
		expect(screen.getByRole('img', { name: `Local ${unitNumber} · Erasmus Tower` }).closest('article')).not.toHaveClass('is-rented');

		fireEvent.click(screen.getByRole('button', { name: /Voir la photo/i }));
		expect(screen.getByRole('dialog')).toBeInTheDocument();
		fireEvent.click(screen.getAllByRole('button', { name: 'Fermer la galerie' })[0]);
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
	});

	it.each(['Local A3 · ERASMUS TOWER', 'Local A4 · ERASMUS TOWER', 'Local B6 · ERASMUS TOWER'])('marks %s as rented and disables its gallery', (title) => {
		const rentedProperty = commercialProperties.find((property) => property.title === title);
		expect(rentedProperty?.is_rented).toBe(true);

		render(<CommercialRentalPage properties={[rentedProperty!]} contact={fallbackContent.contact} />);

		expect(screen.getByText('Loué')).toBeInTheDocument();
		expect(screen.getByRole('img', { name: `${title.split(' · ')[0]} · Erasmus Tower` }).closest('article')).toHaveClass('is-rented');
		expect(screen.getByText('Voir la photo')).toHaveAttribute('aria-disabled', 'true');
		expect(screen.queryByRole('button', { name: /Voir la photo/i })).not.toBeInTheDocument();
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
	});
});
