import { render, screen, fireEvent } from '@testing-library/react';
import { ProjectCatalog } from './projectCatalog';
it('displays all lots, switches types and opens their own floor plan', () => {
	render(<ProjectCatalog />);
	expect(screen.getAllByRole('rowheader')).toHaveLength(33);
	fireEvent.click(screen.getByRole('button', { name: 'Type 5' }));
	fireEvent.click(screen.getByRole('button', { name: 'Plan d’aménagement', pressed: false }));
	expect(screen.getByAltText('Type 5 · Plan d’aménagement')).toHaveAttribute(
		'src',
		'/assets/purple-pearl/type-5-2.webp',
	);
	expect(screen.getByRole('link', { name: 'M2' })).toHaveAttribute('href', '/bien/purple-pearl-m2');
});
