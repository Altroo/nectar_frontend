import { apartments, shops, projectListings, localizeLot } from './purplePearl';
it('matches the dated schedule, including the two setback floors and separate shop areas', () => {
	expect(apartments.map((l) => l.code)).toEqual(Array.from({ length: 30 }, (_, i) => 'A' + (i + 1)));
	expect(apartments[24]).toMatchObject({ code: 'A25', baths: 2 });
	expect(apartments.filter((l) => l.terrace)).toHaveLength(6);
	expect(apartments.filter((l) => l.model === 2).map((l) => l.code)).toEqual(['A4', 'A9', 'A14', 'A19']);
	expect(apartments.map((l) => l.price)).toEqual([
		1268000,
		1068300,
		...Array(4).fill([1175500, 962900, 804500, 1445200, 1510300]).flat(),
		1464900,
		1087900,
		1199200,
		1380300,
		911100,
		1011900,
		1178400,
		876800,
	]);
	expect(shops.map((l) => [l.area, l.mezzanine, l.price])).toEqual([
		[168.99, 52.79, 3907700],
		[125.61, 30.89, 2821100],
		[180.66, 42.83, 4041500],
	]);
	expect(localizeLot(projectListings[3], apartments[3], 'en').photos).toHaveLength(5);
});
