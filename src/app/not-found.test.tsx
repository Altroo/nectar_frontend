import { render, screen } from '@testing-library/react';
import NotFound from './not-found';
jest.mock('@/utils/serverTranslations', () => ({ requestLocale: async () => ({ language: 'es' }) }));
it('offers a localized route back home', async () => {
	render(await NotFound());
	expect(screen.getByRole('heading')).toHaveTextContent('Página no encontrada');
	expect(screen.getByRole('link', { name: 'Inicio' })).toHaveAttribute('href', '/es');
});
