import { render, screen, fireEvent } from '@testing-library/react';
import { ProjectCatalog } from './projectCatalog';
it('presents apartment types and floor plans without the price list or brochure', () => {
	const { container } = render(<ProjectCatalog />);
	expect(screen.queryByRole('table')).not.toBeInTheDocument();
	expect(container.querySelector('a[download], a[href*=".pdf"], #tarifs')).toBeNull();
	expect(container).not.toHaveTextContent(/MAD|Grille de prix|brochure/i);
	fireEvent.click(screen.getByRole('button', { name: 'Type 5' }));
	fireEvent.click(screen.getByRole('button', { name: 'Plan d’aménagement', pressed: false }));
	expect(screen.getByAltText('Type 5 · Plan d’aménagement')).toHaveAttribute(
		'src',
		'/assets/purple-pearl/type-5-2.webp',
	);
	expect(screen.getByRole('link', { name: 'Demander une visite' })).toHaveAttribute('href', '#visite');
	expect(container).not.toHaveTextContent(/MAD/);
});
