import type { LanguageCode } from '@/translations';
import { copyFor, projectListings } from '@/data/purplePearl';
import type { Property, Transaction, PropertyType } from '@/types/siteTypes';

export const catalog = (properties: Property[]) => [...properties, ...projectListings];
export type SearchRow = Pick<Property, 'district' | 'transaction' | 'property_type' | 'is_sold' | 'is_rented' | 'nightly_rate'>;
export const available = (p: SearchRow) => !p.is_sold && !p.is_rented;
export const publishedAmount = (p: SearchRow) =>
	available(p) && p.transaction === 'rent' ? p.nightly_rate?.mad : undefined;
export const listingPath = (transaction: Transaction, type: PropertyType) =>
	(transaction === 'sale' ? '/vente-' : '/location-') + (type === 'apartment' ? 'appartement' : 'local');
export const propertyPath = (p: Property) =>
	'/bien/' +
	(p.lot
		? 'purple-pearl-' + p.lot.code.toLowerCase()
		: listingPath(p.transaction, p.property_type).slice(1) +
			'-' +
			(p.listingSlug ?? p.title)
				.toLowerCase()
				.normalize('NFD')
				.replace(/[\u0300-\u036f]/g, '')
				.replace(/[^a-z0-9]+/g, '-')
				.replace(/^-|-$/g, ''));
export const districtLabel = (district: string, language: LanguageCode) => {
	const l = copyFor(language);
	const names: Record<string, string> = {
		'Centre-ville': l('Centre-ville', 'City center', 'Centro', 'وسط المدينة'),
		Marina: l('Marina', 'Marina', 'Marina', 'المارينا'),
		Malabata: l('Malabata', 'Malabata', 'Malabata', 'مالاباطا'),
		Iberia: l('Iberia', 'Iberia', 'Iberia', 'إيبيريا'),
		Aouama: l('Aouama', 'Aouama', 'Aouama', 'العوامة'),
	};
	return names[district] ?? district;
};
export type Search = Record<string, string | string[] | undefined>;
export const filtersFrom = (params: Search) => {
	const district = typeof params.quartier === 'string' ? params.quartier : '';
	const budget = typeof params.budget === 'string' && /^\d+$/.test(params.budget) ? params.budget : '';
	return { district, budget, availableOnly: params.disponible === '1' };
};
export const requestLink = (property: Property) =>
	'/?' +
	new URLSearchParams({ ref: property.title, project: property.transaction, type: property.property_type }) +
	'#contact';
