import { fallbackContent, fallbackEventIdeas, fallbackGuidePlaces, fallbackPurplePearlPlans, fallbackTestimonials } from '@/data/fallbackContent';
import {
	isLanguageCode,
	languageDirection,
	localizeContact,
	localizeEventIdea,
	localizeGuidePlace,
	localizeProperty,
	localizePurplePlan,
	localizeTestimonial,
	localizedPageTitle,
	translate,
} from '@/translations';

describe('translations', () => {
	it('validates supported languages and their direction', () => {
		expect(isLanguageCode('fr')).toBe(true);
		expect(isLanguageCode('ar')).toBe(true);
		expect(isLanguageCode('de')).toBe(false);
		expect(languageDirection('ar')).toBe('rtl');
		expect(languageDirection('en')).toBe('ltr');
	});

	it('uses the same Spanish term for mezzanines on detail pages and in the project', () => {
		expect(translate('es', 'listing.meta.mezzanine')).toBe('Entreplanta');
	});

	it('keeps French punctuation on the same line in text coming from the catalogue', () => {
		const texts = [
			...fallbackEventIdeas.map((item) => localizeEventIdea('fr', item).description),
			...fallbackGuidePlaces.map((item) => localizeGuidePlace('fr', item).description),
			...fallbackTestimonials.map((item) => localizeTestimonial('fr', item).quote),
			...fallbackPurplePearlPlans.map((item) => localizePurplePlan('fr', item).button_label),
		];
		for (const text of texts) expect(text).not.toMatch(/ [?!;:]/);
	});

	it('resolves nested values, interpolation, and fallbacks', () => {
		expect(translate('en', 'listing.openAlbum', '', { title: 'Hilton' })).toBe('Open photo album for Hilton');
		expect(translate('es', 'missing.key', 'Fallback')).toBe('Fallback');
	});

	it('localizes content records without mutating their identity fields', () => {
		const guide = localizeGuidePlace('en', fallbackGuidePlaces[0]);
		const event = localizeEventIdea('en', fallbackEventIdeas[0]);
		const property = localizeProperty('en', fallbackContent.properties[0]);
		const testimonial = localizeTestimonial('en', fallbackTestimonials[0]);
		const plan = localizePurplePlan('en', fallbackPurplePearlPlans[0]);

		expect(guide.id).toBe(fallbackGuidePlaces[0].id);
		expect(guide.title).not.toBe(fallbackGuidePlaces[0].title);
		expect(event.category).toBe('Birthday');
		expect(property.photos).toHaveLength(fallbackContent.properties[0].photos.length);
		expect(testimonial.details).toContain('nights');
		expect(plan.button_label).toBe('Facade');
	});

	it('localizes contact addresses and page titles', () => {
		expect(localizeContact('en', fallbackContent.contact).address).toBe('148 Avenue Mohammed V, 90000 Tangier, Morocco');
		expect(localizedPageTitle('en', '/vente-appartement')).toContain('Apartments');
		expect(localizedPageTitle('fr', '/unknown')).toBe(localizedPageTitle('fr', '/'));
	});
});

it('localizes photo captions and replaces expired prices across locales',()=>{
	const p=fallbackContent.properties.find(row=>row.title.includes('302'))!;
	expect(localizeProperty('fr',p).floor).toBe('Étage 3');
	expect(localizeProperty('en',p).photos[0].alt_text).toBe('View from Marina apartment No. 302');
	expect(localizeProperty('es',p).photos[0].alt_text).toContain('Vista desde el apartamento');
	expect(localizeProperty('ar',p).photos[0].alt_text).toContain('إطلالة من شقة مارينا');
	expect(localizeProperty('ar',p).photos.some(photo=>photo.title.includes('دورة المياه'))).toBe(true);
	expect(translate('ar', 'forms.contact.propertyTypes.2')).toBe('مكتب');
	expect(translate('ar', 'forms.contact.propertyTypes.3')).toBe('محل');
	const rental={...fallbackContent.properties.find(row=>row.transaction==='rent')!,price:'900 DH',price_note:'Prix indiqué pour octobre 2026.'};
	expect(localizeProperty('fr',rental)).toMatchObject({price:'Tarif par nuit sur demande',price_note:''});
	for(const lang of ['en','es','ar'] as const){
		expect(localizeProperty(lang,rental).price).not.toMatch(/900|DH|2026/);
	}
});

it('labels active nightly rates in all languages and links only a matched review', () => {
	const apartment = fallbackContent.properties.find(p => p.transaction === 'rent' && p.property_type === 'apartment' && !p.is_sold)!;
	const nightly_rate = { mad: 1050, start: '2027-02-01', end: '2027-02-28' };
	for (const lang of ['fr','ar','en','es'] as const) {
		const unit = localizeProperty(lang, { ...apartment, nightly_rate });
		expect(unit.price).toContain('MAD');
		expect(unit.price_note).toContain('2027');
		expect(localizeProperty(lang, { ...apartment, nightly_rate, is_sold: true }).price).toBe('');
		expect(localizeContact(lang, fallbackContent.contact).address).toContain('148');
	}
	const reviews = fallbackTestimonials.map(t => localizeTestimonial('fr',t));
	expect(reviews.filter(t => t.sourceUrl).map(t => t.client_name)).toEqual(['Audrey']);
});
