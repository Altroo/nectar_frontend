import { catalog, listingPath, propertyPath, filtersFrom, available } from './catalog';
import { localizedPath, unprefixed } from './locale';
import { fallbackContent } from '@/data/fallbackContent';
import { languages, localizeProperty } from '@/translations';

const all = catalog(fallbackContent.properties);
it('keeps links unique and stable when localized or using fallback IDs', () => {
	expect(new Set(all.map(propertyPath)).size).toBe(all.length);
	for (const p of all)
		for (const { code } of languages) {
			const dest = propertyPath(localizeProperty(code, { ...p, id: p.id + 350 }));
			expect(dest).toBe(propertyPath(p));
			expect(unprefixed(localizedPath(code, dest))).toBe(dest);
		}
});
it('recognizes filters and all four listing routes', () => {
	expect(new Set(all.filter(available).map((p) => listingPath(p.transaction, p.property_type))).size).toBe(4);
	expect(filtersFrom({ quartier: 'Marina', budget: '-9', disponible: '1' })).toEqual({
		district: 'Marina',
		budget: '',
		availableOnly: true,
	});
	expect(filtersFrom({ quartier: ['bad'], budget: '1000000' })).toEqual({
		district: '',
		budget: '1000000',
		availableOnly: false,
	});
});
