import { apartments, shops, projectListings, localizeLot } from './purplePearl';
it('matches the dated schedule, including the two setback floors and separate shop areas', () => {
	expect(apartments.map((l) => l.code)).toEqual(Array.from({ length: 30 }, (_, i) => 'A' + (i + 1)));
	expect(apartments[24]).toMatchObject({ code: 'A25', baths: 2 });
	expect(apartments.filter((l) => l.terrace)).toHaveLength(6);
	expect(apartments.filter((l) => l.model === 2).map((l) => l.code)).toEqual(['A4', 'A9', 'A14', 'A19']);
	for (const apartment of projectListings.filter((row) => row.property_type === 'apartment')) {
		expect(apartment.lot).not.toHaveProperty('price');
		expect(apartment.price).toBe('');
		for (const lang of ['fr', 'ar', 'en', 'es'] as const) {
			expect(localizeLot(apartment, apartment.lot!, lang)).toMatchObject({ price: '', price_note: '' });
		}
	}
	expect(shops.map((l) => [l.area, l.mezzanine, l.price])).toEqual([
		[168.99, 52.79, 3907700],
		[125.61, 30.89, 2821100],
		[180.66, 42.83, 4041500],
	]);
	expect(localizeLot(projectListings[3], apartments[3], 'en').photos).toHaveLength(5);
});
