'use client';

import { useEffect, useState } from 'react';
import { LinkedFooter, MainHeader } from '@/components/layouts/siteLayout';
import { useTranslation } from '@/contexts/languageContext';
import { commercialRentalCopies } from '@/data/rawData';
import { copyFor, areaLabel, lotCopy } from '@/data/purplePearl';
import { available, publishedAmount, districtLabel, propertyPath, requestLink } from '@/utils/catalog';
import { localizedPath } from '@/utils/locale';
import { localizeProperty } from '@/translations';
import type { GalleryImageVariant, ListingPageProps, Property, Transaction } from '@/types/siteTypes';
import { useFavorites } from '@/utils/favorites';

const apartmentFavoriteStorageKey = (transaction: Transaction) =>
	`nectar-${transaction === 'sale' ? 'vente' : 'location'}-appartement-favorites`;

const saleApartmentGroup = (property: Property) => {
	if (property.is_sold) return 3;
	if (property.residence.toUpperCase().startsWith('MARINA')) return 0;
	if (property.residence.toUpperCase() === 'HILTON') return 1;
	return 2;
};

const albumAssetPattern =
	/^\/assets\/(?:city-center|erasmus|hilton-n03|hilton-n05|hilton-n11|hilton-n11-12th|hilton-n13|mandelson-n47|marina-n302|marina-n303|marina-n306|hilton-137m2)\//;

const galleryImageVariant = (image: string, variant: GalleryImageVariant) => {
	if (!albumAssetPattern.test(image)) {
		return image;
	}

	if (image.endsWith('.png')) {
		return image.replace(/\.png$/, `-${variant}.jpg`);
	}

	return image.replace(/-(large|card|thumb)\.jpg$/, `-${variant}.jpg`);
};

export const ListingPage = ({
	initialFilters,
	transaction,
	propertyType,
	title,
	kicker,
	description,
	sectionTitle,
	sectionDescription,
	properties,
	contact,
}: ListingPageProps) => {
	const [query, setQuery] = useState('');
	const [residence, setResidence] = useState('');
	const [rooms, setRooms] = useState('');
	const [minSurface, setMinSurface] = useState('');
	const [maxBudget, setMaxBudget] = useState(initialFilters?.budget ?? '');
	const [district, setDistrict] = useState(initialFilters?.district ?? '');
	const [availableOnly, setAvailableOnly] = useState(initialFilters?.availableOnly ?? false);
	const [favoritesOnly, setFavoritesOnly] = useState(false);
	const { language, t } = useTranslation();
	const pageKey = `listing.pages.${transaction}.${propertyType}`;
	const l = copyFor(language);
	const favoriteStorageKey =
		propertyType === 'commercial' ? 'nectar-vente-local-favorites' : apartmentFavoriteStorageKey(transaction);

	const { favoriteIds, toggleFavorite } = useFavorites(favoriteStorageKey);

	const rows = properties
		.filter((property) => property.transaction === transaction && property.property_type === propertyType)
		.sort((a, b) => {
			const groupOrder =
				transaction === 'sale' && propertyType === 'apartment' ? saleApartmentGroup(a) - saleApartmentGroup(b) : 0;
			const soldOrder = propertyType === 'apartment' ? Number(a.is_sold) - Number(b.is_sold) : 0;
			return soldOrder || groupOrder || a.sort_order - b.sort_order;
		})
		.map((property) => localizeProperty(language, property));

	const residences = Array.from(new Set(rows.map((property) => property.residence).filter(Boolean)));
	const roomChoices = Array.from(
		new Set(rows.map((property) => property.bedrooms).filter((value): value is number => Boolean(value))),
	).sort((a, b) => a - b);
	const districts = Array.from(new Set(rows.map((p) => p.district).filter(Boolean)));
	const usesBudgetFilter = rows.some((p) => publishedAmount(p));

	const searchTerm = query.trim().toLowerCase();
	const visibleRows = rows.filter((property) => {
		const searchable = [
			property.title,
			property.tag,
			property.residence,
			property.district,
			districtLabel(property.district, language),
			property.address,
			property.description,
			property.unit_number,
		]
			.join(' ')
			.toLowerCase();
		const matchesQuery = !searchTerm || searchable.includes(searchTerm);
		const matchesResidence = !residence || property.residence.toLowerCase() === residence.toLowerCase();
		const matchesRooms = !rooms || String(property.bedrooms) === rooms;
		const matchesSurface = !minSurface || (property.surface_total ?? 0) >= Number(minSurface);
		const matchesBudget = !usesBudgetFilter || !maxBudget || (publishedAmount(property) ?? Infinity) <= Number(maxBudget);
		return (
			(!district || property.district === district) &&
			(!favoritesOnly || favoriteIds?.has(property.id)) &&
			(!availableOnly || available(property)) &&
			matchesQuery &&
			matchesResidence &&
			matchesRooms &&
			matchesSurface &&
			matchesBudget
		);
	});

	return (
		<>
			<MainHeader />
			<section
				className={
					'page-hero ' + (propertyType === 'commercial' ? 'shop-hero' : transaction === 'rent' ? 'rent-hero' : '')
				}
			>
				<span>{t(`${pageKey}.1`, kicker)}</span>
				<h1>{t(`${pageKey}.0`, title)}</h1>
				<p>{t(`${pageKey}.2`, description)}</p>
			</section>
			<main id="resultats" className={`list-section${propertyType === 'commercial' ? ' local' : ''}`}>
				<div className="list-head">
					<h2>{t(`${pageKey}.3`, sectionTitle)}</h2>
					<p>{t(`${pageKey}.4`, sectionDescription)}</p>
				</div>
				<div className="filters">
					<label>
						{t('listing.search')}
						<input
							placeholder={
								propertyType === 'apartment'
									? t('listing.searchApartmentPlaceholder')
									: t('listing.searchCommercialPlaceholder')
							}
							type="text"
							value={query}
							onChange={(event) => setQuery(event.target.value)}
						/>
					</label>
					<label>
						{t('home.searchDistrict')}
						<select value={district} onChange={(e) => setDistrict(e.target.value)}>
							<option value="">{t('home.all')}</option>
							{districts.map((d) => (
								<option key={d} value={d}>
									{districtLabel(d, language)}
								</option>
							))}
						</select>
					</label>
					{residences.length > 1 && (
						<label>
							{t('listing.residence')}
							<select value={residence} onChange={(e) => setResidence(e.target.value)}>
								<option value="">{t('listing.allPlural')}</option>
								{residences.map((item) => (
									<option key={item}>{item}</option>
								))}
							</select>
						</label>
					)}
					{roomChoices.length > 0 && (
						<label>
							{t('listing.bedrooms')}
							<select value={rooms} onChange={(e) => setRooms(e.target.value)}>
								<option value="">{t('listing.allPlural')}</option>
								{roomChoices.map((room) => (
									<option key={room} value={room}>
										{lotCopy(language).rooms[room] ?? room + ' ' + t('listing.bedroomsUnit')}
									</option>
								))}
							</select>
						</label>
					)}
					{rows.some((p) => p.surface_total) && (
						<label>
							{t('listing.minSurface')}
							<input
								dir="ltr"
								placeholder={language === 'ar' ? 'م²' : 'm²'}
								type="number"
								min="0"
								value={minSurface}
								onChange={(e) => setMinSurface(e.target.value)}
							/>
						</label>
					)}
					{usesBudgetFilter && (
						<label>
							{transaction === 'rent' ? l('Budget max. par nuit', 'Max. per night', 'Máximo por noche', 'الحد الأقصى لليلة') : t('listing.budgetMax')}
							<input
								dir="ltr"
								placeholder="MAD"
								type="number"
								min="1"
								value={maxBudget}
								onChange={(e) => setMaxBudget(e.target.value)}
							/>
						</label>
					)}
				</div>
				<div className="result-actions">
					<label>
						<input type="checkbox" checked={availableOnly} onChange={(e) => setAvailableOnly(e.target.checked)} />{' '}
						{l('Disponibles uniquement', 'Available only', 'Solo disponibles', 'المتاح فقط')}
					</label>
					<label>
						<input type="checkbox" disabled={!favoriteIds} checked={favoritesOnly} onChange={(e) => setFavoritesOnly(e.target.checked)} />{' '}
						{l('Mes favoris', 'My favorites', 'Mis favoritos', 'مفضلاتي')}
					</label>
					<button
						type="button"
						onClick={() => {
							setDistrict('');
							setMinSurface('');
							setMaxBudget('');
							setRooms('');
							setResidence('');
							setQuery('');
							setAvailableOnly(false);
							setFavoritesOnly(false);
						}}
					>
						{l('Réinitialiser', 'Reset', 'Restablecer', 'إعادة الضبط')}
					</button>
				</div>
				{maxBudget && usesBudgetFilter && (
					<p>
						{l(
							'Seuls les biens dont le prix est publié sont inclus.',
							'Only listings with published prices are included.',
							'Solo se incluyen inmuebles con precio publicado.',
							'تظهر فقط العقارات ذات الثمن المنشور.',
						)}
					</p>
				)}
				{transaction === 'rent' && propertyType === 'apartment' ? (
					<p className="result-count">
						<span>{visibleRows.length}</span> {t('listing.apartmentsShown')}
					</p>
				) : null}
				<div className={propertyType === 'apartment' ? 'grid apartment-grid' : 'grid'} id="cards">
					{visibleRows.map((property) => (
						<PropertyCard
							key={property.id}
							property={property}
							isFavorite={favoriteIds?.has(property.id)}
							onToggleFavorite={toggleFavorite}
						/>
					))}
				</div>
				{visibleRows.length === 0 ? <div className="no-results">{t('listing.noResults')}</div> : null}
				{transaction === 'rent' && propertyType === 'apartment' ? (
					<section aria-labelledby="apartment-rental-video-title" className="apartment-rental-video">
						<div className="apartment-rental-video__copy">
							<span>{t('listing.video.kicker')}</span>
							<h2 id="apartment-rental-video-title">{t('listing.video.title')}</h2>
							<p>{t('listing.video.description')}</p>
							<a href="https://www.youtube.com/watch?v=3QHSGxBbp0U" rel="noopener" target="_blank">
								{t('listing.video.watch')}
								<svg aria-hidden="true" viewBox="0 0 24 24">
									<path d="m10 8 6 4-6 4V8Z" />
								</svg>
							</a>
						</div>
						<div className="apartment-rental-video__frame">
							<iframe
								allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
								allowFullScreen
								loading="lazy"
								referrerPolicy="strict-origin-when-cross-origin"
								src="https://www.youtube-nocookie.com/embed/3QHSGxBbp0U?rel=0"
								title={t('listing.video.title')}
							/>
						</div>
					</section>
				) : null}
			</main>
			<LinkedFooter contact={contact} />
		</>
	);
};

export const PropertyCard = ({
	property,
	isFavorite,
	onToggleFavorite,
	detail = false,
}: {
	property: Property;
	isFavorite?: boolean;
	onToggleFavorite?: (propertyId: number) => void;
	detail?: boolean;
}) => {
	const { language, t } = useTranslation();
	const l = copyFor(language);
	const labels = lotCopy(language);
	const measure = (text: string) => {
		const n = text.match(/\d+(?:[.,]\d+)?/)?.[0];
		return n ? areaLabel(Number(n.replace(',', '.')), language) : '-';
	};
	const lot = property.lot;
	const extra = lot?.balcony ?? lot?.terrace ?? lot?.mezzanine;
	const link = localizedPath(language, propertyPath(property));
	const isCommercial = property.property_type === 'commercial';
	const isRentalApartment = property.transaction === 'rent' && property.property_type === 'apartment';
	const isSaleApartment = property.transaction === 'sale' && property.property_type === 'apartment';
	const isApartmentListing = isRentalApartment || isSaleApartment;
	const albumPhotos = [...(property.photos ?? [])]
		.filter((photo) => photo.image)
		.sort((a, b) => a.sort_order - b.sort_order);
	const primaryImage = property.image || albumPhotos[0]?.image || '';
	const cardImage = detail ? primaryImage : primaryImage ? galleryImageVariant(primaryImage, 'card') : '';
	const [activePhotoIndex, setActivePhotoIndex] = useState<number | null>(null);
	useEffect(() => {
		if (activePhotoIndex === null) return;
		const escape = (event: KeyboardEvent) => {
			if (event.key === 'Escape') setActivePhotoIndex(null);
		};
		window.addEventListener('keydown', escape);
		return () => window.removeEventListener('keydown', escape);
	}, [activePhotoIndex]);
	const activePhoto = activePhotoIndex === null ? null : albumPhotos[activePhotoIndex];
	const activePhotoImage = activePhoto ? galleryImageVariant(activePhoto.image, 'large') : '';
	const activePhotoCount = albumPhotos.length;
	const showPhoto = (index: number) => setActivePhotoIndex(index);
	const showPreviousPhoto = () => {
		if (!activePhotoCount || activePhotoIndex === null) {
			return;
		}
		setActivePhotoIndex((activePhotoIndex - 1 + activePhotoCount) % activePhotoCount);
	};
	const showNextPhoto = () => {
		if (!activePhotoCount || activePhotoIndex === null) {
			return;
		}
		setActivePhotoIndex((activePhotoIndex + 1) % activePhotoCount);
	};
	const displayTag = property.is_rented
		? l('Loué', 'Rented', 'Alquilado', 'تم كراؤه')
		: property.is_sold && isApartmentListing
			? t('listing.tags.apartmentSold')
			: isSaleApartment
				? t('listing.tags.apartmentForSale')
				: isCommercial && property.transaction === 'rent'
					? t('listing.tags.commercialForRent')
					: isCommercial && property.transaction === 'sale'
						? t('listing.tags.commercialForSale')
						: property.tag;
	const status = property.is_rented
		? displayTag
		: t(property.is_sold ? 'listing.sold' : property.transaction === 'sale' ? 'listing.forSale' : 'listing.forRent');
	const ctaLabel = property.transaction === 'sale' && !property.price
		? t('listing.requestPrice')
		: t('listing.requestAvailability');
	// Keep the full description on the linked detail page and in the search index.
	const summary = isSaleApartment && !detail && !lot && !property.is_sold
		? property.description.split(/(?<=\.)\s+/, 1)[0]
		: property.description;

	return (
		<article
			className={`card${isCommercial ? ' local' : ''}${isSaleApartment ? ' sale-apartment' : ''}${isApartmentListing && property.is_sold ? ' is-sold' : ''}`}
		>
			<div
				className="card-img apartment-card-image"
				style={
					cardImage
						? { backgroundImage: `linear-gradient(135deg,rgba(73,52,37,.24),rgba(73,52,37,.04)),url('${cardImage}')` }
						: undefined
				}
			>
				{!detail && onToggleFavorite ? (
					<>
						<span className={`apartment-card-status${property.is_sold ? ' is-sold' : ''}`}>
							{status}
						</span>
						<button
							className={`apartment-card-favorite${isFavorite ? ' is-favorite' : ''}`}
							type="button"
							aria-label={`${isFavorite ? t('listing.removeFavorite') : t('listing.addFavorite')} · ${property.title}`}
							disabled={isFavorite === undefined}
							aria-pressed={!!isFavorite}
							onClick={() => onToggleFavorite(property.id)}
						>
							<HeartIcon filled={!!isFavorite} />
						</button>
					</>
				) : null}
			</div>
			<div className="card-body">
				<span className="tag">{displayTag}</span>
				<h3>{detail ? property.title : <a href={link}>{property.title}</a>}</h3>
				<p className="card-description">{summary}</p>
				{property.price ? <span className="price">{property.price}</span> : null}
				{property.price_note && (isRentalApartment || lot) ? <p className="price-note">{property.price_note}</p> : null}
				<div className="meta">
					{lot && isSaleApartment && !detail ? (
						<>
							<Meta label={labels.level} value={labels.floor(lot.level)} />
							<Meta label={t('listing.meta.bedrooms')} value={String(lot.rooms)} />
							<Meta
								label={extra ? labels.extra(lot) : l('Extérieur', 'Outdoor area', 'Exterior', 'المساحة الخارجية')}
								value={extra ? areaLabel(extra, language, 2) : '-'}
							/>
							<Meta label={labels.area} value={areaLabel(lot.area, language, 2)} />
						</>
					) : lot ? (
						<>
							<Meta label={labels.level} value={labels.floor(lot.level)} />
							<Meta
								label={lot.mezzanine ? t('listing.meta.rdc') : labels.area}
								value={areaLabel(lot.area, language, 2)}
							/>
							{extra && <Meta label={labels.extra(lot)} value={areaLabel(extra, language, 2)} />}
							<Meta label={l('Lot', 'Unit', 'Unidad', 'الوحدة')} value={lot.code} />
						</>
					) : isRentalApartment ? (
						<>
							<Meta
								label={t('listing.meta.bedrooms')}
								value={
									labels.rooms[property.bedrooms ?? 0] ?? String(property.bedrooms) + ' ' + t('listing.bedroomsUnit')
								}
							/>
							<Meta label={t('listing.meta.floor')} value={property.floor} />
							<Meta label={t('listing.meta.residence')} value={property.residence} />
							<Meta label={t('listing.meta.unit')} value={property.unit_number} />
						</>
					) : isCommercial ? (
						<>
							<Meta
								label={t('listing.meta.globalSurface')}
								value={property.surface_total ? areaLabel(property.surface_total, language) : ''}
							/>
							<Meta label={t('listing.meta.rdc')} value={measure(property.project_label)} />
							<Meta label={t('listing.meta.mezzanine')} value={measure(property.mezzanine)} />
							{property.transaction === 'sale' && (
								<Meta label={commercialRentalCopies[language].weightedSurface} value={measure(property.surface_sold)} />
							)}
						</>
					) : (
						<>
							<Meta label={t('listing.meta.floor')} value={property.floor} />
							<Meta label={t('listing.meta.bedrooms')} value={String(property.bedrooms ?? '')} />
							<Meta
								label={t('listing.meta.globalSurface')}
								value={property.surface_total ? areaLabel(property.surface_total, language) : ''}
							/>
							<Meta label={t('listing.meta.soldSurface')} value={property.surface_sold} />
						</>
					)}
				</div>
				{activePhotoCount ? (
					<div
						className={`property-album${available(property) ? '' : ' is-unavailable'}`}
						aria-label={`${t('listing.album')} ${property.title}`}
					>
						{!available(property) ? (
							<div className="property-album__open">
								{t('listing.album')}{' '}
								<span>
									{activePhotoCount} {activePhotoCount > 1 ? t('listing.photos') : t('listing.photo')}
								</span>
							</div>
						) : (
							<button
								className="property-album__open"
								type="button"
								onClick={() => showPhoto(0)}
								aria-label={t('listing.openAlbum', '', { title: property.title })}
							>
								{t('listing.album')}{' '}
								<span>
									{activePhotoCount} {activePhotoCount > 1 ? t('listing.photos') : t('listing.photo')}
								</span>
							</button>
						)}
						<div className="property-album__thumbs">
							{albumPhotos.slice(0, 4).map((photo, index) =>
								!available(property) ? (
									<span className="property-album__thumb" key={photo.id}>
										<img
											src={galleryImageVariant(photo.image, 'thumb')}
											alt={photo.alt_text || photo.title}
											loading="lazy"
											decoding="async"
											width="180"
											height="180"
										/>
									</span>
								) : (
									<button
										className="property-album__thumb"
										type="button"
										key={photo.id}
										onClick={() => showPhoto(index)}
										aria-label={t('listing.viewPhoto', '', { title: photo.title })}
									>
										<img
											src={galleryImageVariant(photo.image, 'thumb')}
											alt={photo.alt_text || photo.title}
											loading="lazy"
											decoding="async"
											width="180"
											height="180"
										/>
									</button>
								),
							)}
						</div>
					</div>
				) : null}
				{available(property) && (
					<a className="cta" href={localizedPath(language, requestLink(property))}>
						{ctaLabel}
					</a>
				)}
			</div>
			{available(property) && activePhoto ? (
				<div
					className="property-album-modal"
					role="dialog"
					aria-modal="true"
					aria-label={`${t('listing.album')} ${property.title}`}
				>
					<button
						className="property-album-modal__backdrop"
						type="button"
						aria-label={t('listing.closeAlbum')}
						onClick={() => setActivePhotoIndex(null)}
					/>
					<div className="property-album-modal__window">
						<button
							className="property-album-modal__close"
							type="button"
							aria-label={t('listing.closeAlbum')}
							onClick={() => setActivePhotoIndex(null)}
						>
							×
						</button>
						<img src={activePhotoImage} alt={activePhoto.alt_text || activePhoto.title} decoding="async" />
						<footer className="property-album-modal__footer">
							<div>
								<strong>{activePhoto.title}</strong>
								<span>
									{(activePhotoIndex ?? 0) + 1} / {activePhotoCount}
								</span>
							</div>
							<div className="property-album-modal__controls">
								<button type="button" onClick={showPreviousPhoto}>
									{t('listing.previous')}
								</button>
								<button type="button" onClick={showNextPhoto}>
									{t('listing.next')}
								</button>
							</div>
						</footer>
					</div>
				</div>
			) : null}
		</article>
	);
};

const Meta = ({ label, value }: { label: string; value: string }) => (
	<div>
		<small>{label}</small>
		<strong>{value}</strong>
	</div>
);

const HeartIcon = ({ filled }: { filled: boolean }) => (
	<svg aria-hidden="true" viewBox="0 0 24 24">
		<path
			fill={filled ? 'currentColor' : 'none'}
			d="M20.8 4.7a5.5 5.5 0 0 0-7.8 0L12 5.8l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.4 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"
		/>
	</svg>
);
