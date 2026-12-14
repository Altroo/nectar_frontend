import type { LanguageCode } from '@/translations';
import type { Property } from '@/types/siteTypes';

// Résidence Purple Pearl, price schedule dated 12 December 2026, pp. 9 and 10.
// Interior areas exclude balconies, terraces and mezzanines. Prices include tax.
export type Lot = {
	code: string;
	level: number;
	area: number;
	price: number;
	rooms: number;
	baths: number;
	suite?: boolean;
	lounge?: boolean;
	laundry?: boolean;
	balcony?: number;
	terrace?: number;
	mezzanine?: number;
	model?: 2 | 4 | 5;
};

const standardFloor = (level: number): Lot[] => {
	const code = (n: number) => 'A' + ((level - 1) * 5 + n + 2);
	return [
		{ code: code(1), level, rooms: 2, baths: 1, lounge: true, area: 82.85, balcony: 2.23, price: 1175500 },
		{ code: code(2), level, rooms: 2, baths: 1, laundry: true, area: 68.78, price: 962900, model: 2 },
		{ code: code(3), level, rooms: 2, baths: 1, area: 56.35, balcony: 2.23, price: 804500 },
		{ code: code(4), level, rooms: 3, baths: 2, suite: true, area: 103.23, price: 1445200, model: 4 },
		{ code: code(5), level, rooms: 3, baths: 2, suite: true, lounge: true, area: 107.88, price: 1510300, model: 5 },
	];
};

export const apartments: Lot[] = [
	{ code: 'A1', level: 0, rooms: 3, baths: 1, lounge: true, area: 90.57, price: 1268000 },
	{ code: 'A2', level: 0, rooms: 3, baths: 1, area: 76.31, price: 1068300 },
	...[1, 2, 3, 4].flatMap(standardFloor),
	{ code: 'A23', level: 5, rooms: 2, baths: 2, area: 84.11, terrace: 41.05, price: 1464900 },
	{ code: 'A24', level: 5, rooms: 2, baths: 1, lounge: true, area: 62.58, terrace: 30.25, price: 1087900 },
	{ code: 'A25', level: 5, rooms: 2, baths: 2, suite: true, area: 72.59, terrace: 26.14, price: 1199200 },
	{ code: 'A26', level: 5, rooms: 2, baths: 2, suite: true, lounge: true, area: 87.5, terrace: 22.19, price: 1380300 },
	{ code: 'A27', level: 6, rooms: 1, baths: 1, area: 53.88, terrace: 22.39, price: 911100 },
	{ code: 'A28', level: 6, rooms: 1, baths: 1, area: 57.67, terrace: 29.22, price: 1011900 },
	{ code: 'A29', level: 6, rooms: 2, baths: 2, area: 84.17, price: 1178400 },
	{ code: 'A30', level: 6, rooms: 2, baths: 1, lounge: true, area: 62.63, price: 876800 },
];
export const shops: Lot[] = [
	{ code: 'M1', level: 0, rooms: 0, baths: 0, area: 168.99, mezzanine: 52.79, price: 3907700 },
	{ code: 'M2', level: 0, rooms: 0, baths: 0, area: 125.61, mezzanine: 30.89, price: 2821100 },
	{ code: 'M3', level: 0, rooms: 0, baths: 0, area: 180.66, mezzanine: 42.83, price: 4041500 },
];
export const lots = [...apartments, ...shops];

export const copyFor = (language: LanguageCode) => (fr: string, en: string, es: string, ar: string) =>
	({ fr, en, es, ar })[language];
export const numberLabel = (n: number, language: LanguageCode, digits = 0) =>
	new Intl.NumberFormat(language === 'ar' ? 'ar-MA' : language, {
		numberingSystem: 'latn',
		minimumFractionDigits: digits,
		maximumFractionDigits: 2,
	}).format(n);
export const areaLabel = (n: number, language: LanguageCode, digits = 0) =>
	numberLabel(n, language, digits) + (language === 'ar' ? ' م²' : ' m²');
export const money = (n: number, language: LanguageCode) => numberLabel(n, language) + ' MAD';
export const lotCopy = (language: LanguageCode) => {
	const l = copyFor(language);
	return {
		level: l('Étage', 'Floor', 'Planta', 'الطابق'),
		floor: (level: number) =>
			level === 0
				? l('Rez-de-chaussée', 'Ground floor', 'Planta baja', 'الطابق الأرضي')
				: level < 5
					? l('Étage ', 'Floor ', 'Planta ', 'الطابق ') + level
					: l(
							level === 5 ? '1er étage en retrait' : '2e étage en retrait',
							level === 5 ? 'First setback floor' : 'Second setback floor',
							level === 5 ? 'Primer retranqueo' : 'Segundo retranqueo',
							level === 5 ? 'الطابق المتراجع الأول' : 'الطابق المتراجع الثاني',
						),
		area: l('Surface habitable', 'Living area', 'Superficie habitable', 'المساحة السكنية'),
		extra: (lot: Lot) =>
			lot.terrace
				? l('Terrasse', 'Terrace', 'Terraza', 'شرفة واسعة')
				: lot.balcony
					? l('Balcon', 'Balcony', 'Balcón', 'شرفة')
					: lot.mezzanine
						? l('Mezzanine', 'Mezzanine', 'Entreplanta', 'الميزانين')
						: '',
		price: l('Prix TTC', 'Price incl. tax', 'Precio con impuestos', 'الثمن شامل الضرائب'),
		date: l(
			'Prix TTC au 12 décembre 2026',
			'Prices incl. tax as of December 12, 2026',
			'Precios con impuestos al 12 de diciembre de 2026',
			'الأثمنة شاملة للضرائب بتاريخ 12 دجنبر 2026',
		),
		rooms: [
			'',
			l('1 chambre', '1 bedroom', '1 dormitorio', 'غرفة واحدة'),
			l('2 chambres', '2 bedrooms', '2 dormitorios', 'غرفتان'),
			l('3 chambres', '3 bedrooms', '3 dormitorios', '3 غرف'),
		],
		images: [
			l('Salon', 'Living room', 'Salón', 'الصالون'),
			l('Salle à manger', 'Dining room', 'Comedor', 'غرفة الطعام'),
			l('Plan d’aménagement', 'Floor plan', 'Plano de distribución', 'تصميم التهيئة'),
			l('Cuisine', 'Kitchen', 'Cocina', 'المطبخ'),
			l('Chambre parentale', 'Main bedroom', 'Dormitorio principal', 'غرفة النوم الرئيسية'),
		],
	};
};
export const composition = (lot: Lot, language: LanguageCode) => {
	const l = copyFor(language);
	if (lot.mezzanine) {
		const side = [
			l('À droite', 'Right', 'Derecha', 'اليمين'),
			l('Au centre', 'Center', 'Centro', 'الوسط'),
			l('À gauche', 'Left', 'Izquierda', 'اليسار'),
		][Number(lot.code.slice(1)) - 1];
		return (
			side +
			' · ' +
			l(
				'Magasin en rez-de-chaussée avec mezzanine, livré brut, sans finitions intérieures.',
				'Ground-floor retail unit with a mezzanine, delivered without interior finishes.',
				'Local en planta baja con entreplanta, entregado en bruto, sin acabados interiores.',
				'محل بالطابق الأرضي مع ميزانين، يسلم دون تشطيبات داخلية.',
			)
		);
	}
	const labels = lotCopy(language);
	return [
		lot.suite && l('Suite parentale', 'Primary suite', 'Suite principal', 'جناح رئيسي'),
		labels.rooms[lot.rooms - (lot.suite ? 1 : 0)],
		l('salon', 'living room', 'salón', 'صالون'),
		lot.lounge && l('séjour', 'family room', 'sala de estar', 'غرفة معيشة'),
		lot.model && l('cuisine', 'kitchen', 'cocina', 'مطبخ'),
		lot.baths === 2
			? l('2 salles de bain', '2 bathrooms', '2 baños', 'حمامان')
			: l('1 salle de bain', '1 bathroom', '1 baño', 'حمام واحد'),
		lot.laundry && l('2 buanderies', '2 laundry rooms', '2 lavaderos', 'غرفتان للغسيل'),
	]
		.filter(Boolean)
		.join(language === 'ar' ? '، ' : ', ');
};
export const modelImage = (model: number, index: number) =>
	'/assets/purple-pearl/type-' + model + '-' + index + '.webp';
export const facade = '/assets/purple-pearl-building-new.jpg';
export const projectListings: Property[] = lots.map((lot, index) => ({
	id: -(index + 1),
	lot,
	transaction: 'sale',
	property_type: lot.mezzanine ? 'commercial' : 'apartment',
	is_sold: false,
	is_rented: false,
	title: 'Purple Pearl · ' + lot.code,
	residence: 'Purple Pearl',
	district: 'Aouama',
	address: 'Aouama, Bni Makada, Tanger',
	unit_number: lot.code,
	bedrooms: lot.rooms || null,
	surface_total: lot.area,
	sort_order: 1000 + index,
	image: lot.model ? modelImage(lot.model, 0) : facade,
	photos: [],
	tag: '',
	description: '',
	floor: '',
	surface_sold: '',
	mezzanine: '',
	project_label: '',
	price: String(lot.price),
	price_note: '',
	cta_label: '',
}));
export const localizeLot = (property: Property, lot: Lot, language: LanguageCode): Property => {
	const labels = lotCopy(language);
	const l = copyFor(language);
	const model = lot.model;
	const photos = model
		? labels.images.map((title, i) => ({
				id: i,
				title,
				alt_text: 'Purple Pearl · ' + lot.code + ' · ' + title,
				image: modelImage(model, i),
				sort_order: i,
			}))
		: [];
	return {
		...property,
		description: composition(lot, language),
		floor: labels.floor(lot.level),
		price: money(lot.price, language),
		price_note: labels.date,
		address: l(
			'Aouama, Bni Makada, Tanger',
			'Aouama, Bni Makada, Tangier',
			'Aouama, Bni Makada, Tánger',
			'العوامة، بني مكادة، طنجة',
		),
		photos,
	};
};
