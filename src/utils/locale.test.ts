import { localizedPath, unprefixed } from './locale';
it('prefixes anchors and search queries without introducing slash redirects', () => {
	expect(localizedPath('ar', '/#contact')).toBe('/ar#contact');
	expect(localizedPath('en', '/?ref=M2#contact')).toBe('/en?ref=M2#contact');
	expect(localizedPath('fr', '/')).toBe('/');
	expect(unprefixed('/es/vente-local')).toBe('/vente-local');
});
