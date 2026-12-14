'use client';

import { useState, useEffect, useRef } from 'react';
import { useTranslation } from '@/contexts/languageContext';
import { available, publishedAmount, type SearchRow, districtLabel, listingPath } from '@/utils/catalog';
import { localizedPath } from '@/utils/locale';
import { copyFor, projectListings } from '@/data/purplePearl';
import type { PropertyType, Transaction } from '@/types/siteTypes';

export const PropertySearch = ({ properties }: { properties: SearchRow[] }) => {
	const { language, t } = useTranslation();
	const l = copyFor(language);
	const form = useRef<HTMLFormElement>(null);
	useEffect(() => {
		const node = form.current;
		if (!node || !window.IntersectionObserver) return;
		const observer = new IntersectionObserver(([entry]) => {
			node.dataset.inView = String(entry.isIntersecting);
		});
		observer.observe(node);
		return () => observer.disconnect();
	}, []);
	const [type, setType] = useState<PropertyType>('apartment');
	const [transaction, setTransaction] = useState<Transaction>('sale');
	const rows = [...properties, ...projectListings].filter(
		(p) => available(p) && p.property_type === type && p.transaction === transaction,
	);
	const districts = Array.from(new Set(rows.map((p) => p.district).filter(Boolean)));
	const [district, setDistrict] = useState('');
	const priced = rows.some((p) => publishedAmount(p) && (!district || p.district === district));
	const path = localizedPath(language, listingPath(transaction, type));

	return (
		<form
			ref={form}
			className="sunset-search"
			method="get"
			action={path + (transaction === 'rent' && type === 'commercial' ? '#locaux' : '#resultats')}
		>
			<input type="hidden" name="disponible" value="1" />
			<div className="sunset-field">
				<label htmlFor="search-type">{t('home.searchType')}</label>
				<select
					id="search-type"
					value={type}
					onChange={(e) => {
						setType(e.target.value as PropertyType);
						setDistrict('');
					}}
				>
					<option value="apartment">{t('nav.apartment')}</option>
					<option value="commercial">{t('nav.commercial')}</option>
				</select>
			</div>
			<div className="sunset-field">
				<label htmlFor="search-transaction">{t('home.searchTransaction')}</label>
				<select
					id="search-transaction"
					value={transaction}
					onChange={(e) => {
						setTransaction(e.target.value as Transaction);
						setDistrict('');
					}}
				>
					<option value="sale">{t('home.buy')}</option>
					<option value="rent">{t('home.rent')}</option>
				</select>
			</div>
			<div className="sunset-field">
				<label htmlFor="search-district">{t('home.searchDistrict')}</label>
				<select id="search-district" name="quartier" value={district} onChange={(e) => setDistrict(e.target.value)}>
					<option value="">{t('home.all')}</option>
					{districts.map((d) => (
						<option key={d} value={d}>
							{districtLabel(d, language)}
						</option>
					))}
				</select>
			</div>
			<div className="sunset-field">
				<label htmlFor="search-budget">{transaction === 'rent' && type === 'apartment' ? l('Budget par nuit', 'Nightly budget', 'Presupuesto por noche', 'ميزانية الليلة') : t('home.searchBudget')} (MAD)</label>
				<input
					id="search-budget"
					dir={language === 'ar' ? 'rtl' : 'ltr'}
					name="budget"
					disabled={!priced}
					key={`${transaction}-${type}-${priced}`}
					type="number"
					min="1"
					inputMode="numeric"
					placeholder={
						priced ? t('home.searchPlaceholder') : l('Sur demande', 'On request', 'A consultar', 'عند الطلب')
					}
				/>
			</div>
			<button className="sunset-search-btn" type="submit">
				<span aria-hidden="true">⌕</span>
				{t('home.searchButton')}
			</button>
		</form>
	);
};
