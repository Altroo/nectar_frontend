import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ListingPage } from '@/components/pages/listings/listingPage';
import { fallbackContent } from '@/data/fallbackContent';
import { facade, projectListings } from '@/data/purplePearl';
import type { LanguageCode } from '@/translations';

let mockLanguage: LanguageCode = 'fr';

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

describe('ListingPage', () => {
	const saleProperties = fallbackContent.properties.filter((property) => property.transaction === 'sale' && property.property_type === 'apartment');
	const rentalProperties = fallbackContent.properties.filter((property) => property.transaction === 'rent' && property.property_type === 'apartment');

	beforeEach(() => {
		window.localStorage.clear();
		mockLanguage = 'fr';
	});

	it('finds the same apartments by the Arabic neighborhood name as the district filter', () => {
		mockLanguage = 'ar';
		render(
			<ListingPage
				transaction="sale"
				propertyType="apartment"
				title="Sale"
				kicker="Sale kicker"
				description="Sale description"
				sectionTitle="Properties"
				sectionDescription="Available properties"
				properties={saleProperties}
				contact={fallbackContent.contact}
			/>,
		);
		fireEvent.change(screen.getByPlaceholderText('listing.searchApartmentPlaceholder'), {
			target: { value: '  المارينا  ' },
		});
		expect(screen.getAllByRole('article')).toHaveLength(3);
	});

	it('filters apartment listings and exposes an empty state', () => {
		render(
			<ListingPage
				transaction="sale"
				propertyType="apartment"
				title="Sale"
				kicker="Sale kicker"
				description="Sale description"
				sectionTitle="Properties"
				sectionDescription="Available properties"
				properties={saleProperties}
				contact={fallbackContent.contact}
			/>,
		);

		expect(screen.getByText(saleProperties[0].title.replace("N°","N° "))).toBeInTheDocument();
		fireEvent.change(screen.getByPlaceholderText('listing.searchApartmentPlaceholder'), {
			target: { value: 'definitely missing' },
		});
		expect(screen.getByText('listing.noResults')).toBeInTheDocument();
	});

	it('shows Marina first, available Hilton next and sold apartments last despite older sort priorities', () => {
		const properties = saleProperties.map((property) => ({
			...property,
			sort_order: property.sort_order - (property.is_sold ? 100 : property.residence === 'HILTON' ? 50 : 0),
		}));
		render(
			<ListingPage
				transaction="sale"
				propertyType="apartment"
				title="Sale"
				kicker="Sale kicker"
				description="Sale description"
				sectionTitle="Properties"
				sectionDescription="Available properties"
				properties={properties.reverse()}
				contact={fallbackContent.contact}
			/>,
		);

		const cards = screen.getAllByRole('article');
		expect(cards.map((card) => card.querySelector('h3')?.textContent)).toEqual([
			'MARINA BLOC B · N° 302',
			'MARINA BLOC B · N° 303',
			'MARINA BLOC B · N° 306',
			'HILTON · N° 03',
			'HILTON N° 1',
			'HILTON · N° 11',
			'HILTON · N° 13',
			'MANDELSON BLOC A · N° 47',
		]);
		for (const card of cards.slice(0, 5)) expect(card).not.toHaveClass('is-sold');
		for (const card of cards.slice(5)) expect(card).toHaveClass('is-sold');

		fireEvent.change(screen.getByPlaceholderText('listing.searchApartmentPlaceholder'), {
			target: { value: 'Marina' },
		});
		expect(screen.getAllByRole('article').map((card) => card.querySelector('h3')?.textContent)).toEqual([
			'MARINA BLOC B · N° 302',
			'MARINA BLOC B · N° 303',
			'MARINA BLOC B · N° 306',
		]);
	});

	it('keeps fact positions and uses only the façade for Purple Pearl apartments', () => {
		render(
			<ListingPage
				transaction="sale"
				propertyType="apartment"
				title="Sale"
				kicker="Sale kicker"
				description="Sale description"
				sectionTitle="Properties"
				sectionDescription="Available properties"
				properties={projectListings.slice(1, 4)}
				contact={fallbackContent.contact}
			/>,
		);

		const cards = screen.getAllByRole('article');
		expect(cards.map((card) => card.querySelector('.meta > :nth-child(3) small')?.textContent)).toEqual([
			'Extérieur',
			'Balcon',
			'Extérieur',
		]);
		expect(cards.map((card) => card.querySelector('.meta > :nth-child(2) strong')?.textContent)).toEqual(['3', '2', '2']);
		for (const card of cards) {
			expect(card.querySelector('.meta > :nth-child(4) small')).toHaveTextContent('Surface habitable');
			expect(card.querySelector('.cta')).toHaveTextContent('listing.requestPrice');
			expect(card.querySelector('.price, .price-note, a[href*="#tarifs"]')).toBeNull();
			expect(card.querySelector<HTMLElement>('.card-img')?.style.backgroundImage).toContain(facade);
			expect(card.querySelector('.property-album')).toBeNull();
		}
		expect(screen.queryByPlaceholderText('MAD')).not.toBeInTheDocument();
	});

	it('keeps all shops on request when an old URL includes a budget', () => {
		render(
			<ListingPage
				transaction="sale"
				propertyType="commercial"
				title="Sale"
				kicker="Sale kicker"
				description="Sale description"
				sectionTitle="Properties"
				sectionDescription="Available properties"
				initialFilters={{ district: 'Aouama', budget: '3000000', availableOnly: true }}
				properties={projectListings.filter((p) => p.property_type === 'commercial')}
				contact={fallbackContent.contact}
			/>,
		);
		const cards = screen.getAllByRole('article');
		expect(cards).toHaveLength(3);
		for (const card of cards) {
			expect(card.querySelector('.cta')).toHaveTextContent('listing.requestPrice');
			expect(card.querySelector('.price, .price-note')).toBeNull();
		}
		expect(screen.queryByPlaceholderText('MAD')).not.toBeInTheDocument();
	});

	it('toggles favorites and opens a property album', async () => {
		render(
			<ListingPage
				transaction="sale"
				propertyType="apartment"
				title="Sale"
				kicker="Sale kicker"
				description="Sale description"
				sectionTitle="Properties"
				sectionDescription="Available properties"
				properties={[saleProperties[0]]}
				contact={fallbackContent.contact}
			/>,
		);
		const favorite = screen.getByRole('button', { name: new RegExp(`listing.addFavorite.*${saleProperties[0].title.replace("N°","N° ")}`) });

		await waitFor(() => expect(favorite).toBeEnabled());
		fireEvent.click(favorite);
		expect(favorite).toHaveAttribute('aria-pressed', 'true');
		fireEvent.click(screen.getByRole('button', { name: 'listing.openAlbum' }));
		expect(screen.getByRole('dialog')).toBeInTheDocument();
		fireEvent.keyDown(window,{key:'Escape'});
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
	});

	it.each(['HILTON · N°11', 'HILTON · N°13', 'MANDELSON BLOC A · N°47'])('keeps %s thumbnails visible without album access', (title) => {
		const soldProperty = saleProperties.find((property) => property.title === title);
		expect(soldProperty).toBeDefined();
		expect(soldProperty?.is_sold).toBe(true);

		render(
			<ListingPage
				transaction="sale"
				propertyType="apartment"
				title="Sale"
				kicker="Sale kicker"
				description="Sale description"
				sectionTitle="Properties"
				sectionDescription="Available properties"
				properties={[soldProperty!]}
				contact={fallbackContent.contact}
			/>,
		);

		expect(screen.getByText(soldProperty!.title.replace("N°","N° "))).toBeInTheDocument();
		expect(screen.getByText('listing.sold')).toBeInTheDocument();
		expect(screen.getByText('listing.tags.apartmentSold')).toBeInTheDocument();
		expect(screen.getByRole('img', { name: soldProperty!.photos[0].alt_text.replace("N°","N° ") })).toBeInTheDocument();
		expect(screen.queryByRole('button', { name: 'listing.openAlbum' })).not.toBeInTheDocument();
		expect(screen.queryByRole('button', { name: 'listing.viewPhoto' })).not.toBeInTheDocument();
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
	});

	it('keeps dated, on-request and unavailable rentals distinct within the same row', () => {
		const [priced, onRequest, rented] = rentalProperties.filter((property) => !property.is_sold && !property.is_rented);
		render(
			<ListingPage
				transaction="rent"
				propertyType="apartment"
				title="Rent"
				kicker="Rent kicker"
				description="Rent description"
				sectionTitle="Properties"
				sectionDescription="Available properties"
				properties={[
					{ ...priced, nightly_rate: { mad: 900, start: '2027-01-01', end: '2027-01-31' } },
					{ ...onRequest, nightly_rate: null },
					{ ...rented, is_rented: true },
				]}
				contact={fallbackContent.contact}
			/>,
		);

		const datedCard = screen.getByText(/900\s*MAD par nuit/).closest('article');
		expect(datedCard?.querySelector('.price-note')).toHaveTextContent('2027');
		expect(screen.getByText('Tarif par nuit sur demande').closest('article')?.querySelector('.price-note')).toBeNull();
		const rentedCard = screen.getAllByText('Loué')[0].closest('article');
		expect(rentedCard?.querySelector('.apartment-card-status')).toHaveTextContent('Loué');
		expect(rentedCard?.querySelector('.tag')).toHaveTextContent('Loué');
		expect(rentedCard?.querySelector('.price, .cta, button.property-album__open')).toBeNull();
	});

	it('shows available rentals first and sold rentals last, including after filtering', () => {
		render(
			<ListingPage
				transaction="rent"
				propertyType="apartment"
				title="Rent"
				kicker="Rent kicker"
				description="Rent description"
				sectionTitle="Properties"
				sectionDescription="Available properties"
				properties={[...rentalProperties].reverse()}
				contact={fallbackContent.contact}
			/>,
		);

		const cards = screen.getAllByRole('article');
		expect(cards.map((card) => card.querySelector('h3')?.textContent)).toEqual([
			'Appartement Hilton N° 05',
			'Appartement Hilton N° 11 - Étage 12',
			'Appartement City Center Ra1 N° B',
			'Appartement Hilton N° 11',
			'Appartement Hilton N° 13',
		]);
		for (const card of cards.slice(0, 3)) expect(card).not.toHaveClass('is-sold');
		for (const card of cards.slice(3)) expect(card).toHaveClass('is-sold');

		fireEvent.change(screen.getByPlaceholderText('listing.searchApartmentPlaceholder'), {
			target: { value: 'Hilton' },
		});
		expect(screen.getAllByRole('article').map((card) => card.querySelector('h3')?.textContent)).toEqual([
			'Appartement Hilton N° 05',
			'Appartement Hilton N° 11 - Étage 12',
			'Appartement Hilton N° 11',
			'Appartement Hilton N° 13',
		]);
	});

	it.each(['Appartement Hilton N°11', 'Appartement Hilton N°13'])('marks %s as sold without album access', (title) => {
		const soldRental = rentalProperties.find((property) => property.title === title);
		expect(soldRental?.is_sold).toBe(true);

		render(
			<ListingPage
				transaction="rent"
				propertyType="apartment"
				title="Rent"
				kicker="Rent kicker"
				description="Rent description"
				sectionTitle="Properties"
				sectionDescription="Available properties"
				properties={[soldRental!]}
				contact={fallbackContent.contact}
			/>,
		);

		expect(screen.getByText(soldRental!.title.replace("N°","N° ")).closest('article')).toHaveClass('is-sold');
		expect(screen.getByText('listing.sold')).toBeInTheDocument();
		expect(screen.getByText('listing.tags.apartmentSold')).toBeInTheDocument();
		expect(screen.getByRole('img', { name: soldRental!.photos[0].alt_text.replace("N°","N° ") })).toBeInTheDocument();
		expect(screen.queryByRole('button', { name: 'listing.openAlbum' })).not.toBeInTheDocument();
		expect(screen.queryByRole('button', { name: 'listing.viewPhoto' })).not.toBeInTheDocument();
	});
});
