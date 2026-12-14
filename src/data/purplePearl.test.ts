import { apartments, shops, projectListings, localizeLot } from './purplePearl';
it('matches the dated schedule, including the two setback floors and separate shop areas', () => {
	expect(apartments.map((l) => l.code)).toEqual(Array.from({ length: 30 }, (_, i) => 'A' + (i + 1)));
	expect(apartments[24]).toMatchObject({ code: 'A25', baths: 2 });
	expect(apartments.filter((l) => l.terrace)).toHaveLength(6);
	expect(apartments.filter((l) => l.model === 2).map((l) => l.code)).toEqual(['A4', 'A9', 'A14', 'A19']);
	for (const listing of projectListings) {
		expect(listing.lot).not.toHaveProperty('price');
		expect(listing.price).toBe('');
		for (const lang of ['fr', 'ar', 'en', 'es'] as const) {
			expect(localizeLot(listing, listing.lot!, lang)).toMatchObject({ price: '', price_note: '' });
		}
	}
	expect(shops.map((l) => [l.area, l.mezzanine])).toEqual([
		[168.99, 52.79],
		[125.61, 30.89],
		[180.66, 42.83],
	]);
	expect(localizeLot(projectListings[3], apartments[3], 'en').photos).toHaveLength(5);
});
