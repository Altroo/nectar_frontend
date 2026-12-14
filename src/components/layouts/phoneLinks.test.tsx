import { render, screen } from '@testing-library/react';
import { fallbackContent } from '@/data/fallbackContent';
import { PhoneLinks } from './phoneLinks';
it('creates separate phone links', () => {
	render(<PhoneLinks contact={fallbackContent.contact} />);
	expect(screen.getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual([
		'tel:+212675599256',
		'tel:+212773863585',
	]);
});
