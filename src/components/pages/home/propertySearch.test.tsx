import { render, screen, fireEvent } from '@testing-library/react';
import { PropertySearch } from './propertySearch';
import { fallbackContent } from '@/data/fallbackContent';
import { I18nProvider } from '@/contexts/languageContext';
it('only suggests districts with inventory and sends the selected transaction and category', () => {
	const { container } = render(
		<I18nProvider initialLanguage="en">
			<PropertySearch properties={fallbackContent.properties} />
		</I18nProvider>,
	);
	const [type, transaction, district] = screen.getAllByRole('combobox');
	fireEvent.change(district, { target: { value: 'Marina' } });
	expect(screen.getByRole('spinbutton')).toBeDisabled();
	fireEvent.change(type, { target: { value: 'commercial' } });
	expect(district).toHaveValue('');
	expect(district).toHaveTextContent('Aouama');
	expect(container.querySelector('form')).toHaveAttribute('action', '/en/vente-local#resultats');
	fireEvent.change(transaction, { target: { value: 'rent' } });
	expect(district).toHaveTextContent('Malabata');
	expect(container.querySelector('form')).toHaveAttribute('action', '/en/location-local#locaux');
});
