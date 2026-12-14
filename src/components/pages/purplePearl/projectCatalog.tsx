'use client';

import { useState } from 'react';
import { useTranslation } from '@/contexts/languageContext';
import { apartments, areaLabel, modelImage, lotCopy, copyFor, composition } from '@/data/purplePearl';

export const ProjectCatalog = () => {
	const { language } = useTranslation();
	const l = copyFor(language);
	const labels = lotCopy(language);
	const [model, setModel] = useState<2 | 4 | 5>(2);
	const [photo, setPhoto] = useState(0);
	const group = apartments.filter((a) => a.model === model);
	const unit = group[0];
	const type = l('Type', 'Type', 'Tipo', 'النموذج');
	const lotLabel = l('Lot', 'Unit', 'Unidad', 'الوحدة');
	const forSale = l('Appartements', 'Apartments', 'Apartamentos', 'الشقق');
	const view = l('Découvrir les appartements', 'Explore the apartments', 'Descubra los apartamentos', 'اكتشف الشقق');
	const roomName = (i: number) =>
		i === 4 && model !== 2
			? l('Suite parentale', 'Primary suite', 'Suite principal', 'الجناح الرئيسي')
			: i === 1 && model === 5
				? l(
						'Séjour et salle à manger',
						'Family room and dining room',
						'Sala de estar y comedor',
						'غرفة المعيشة والطعام',
					)
				: labels.images[i];
	return (
		<section className="pp-section pp-section--compact pp-catalog" id="appartements">
			<div className="pp-container">
				<h2 className="pp-title-line">{view}</h2>
				<p className="pp-location-note">
					{l(
						'Aouama, Bni Makada, Tanger · 30 appartements · 3 magasins avec mezzanine · 2 ascenseurs',
						'Aouama, Bni Makada, Tangier · 30 apartments · 3 retail units with mezzanines · 2 elevators',
						'Aouama, Bni Makada, Tánger · 30 apartamentos · 3 locales con entreplanta · 2 ascensores',
						'العوامة، بني مكادة، طنجة · 30 شقة · 3 محلات بميزانين · مصعدان',
					)}
				</p>
				<div className="pp-models">
					{([2, 4, 5] as const).map((n) => (
						<button
							type="button"
							key={n}
							aria-pressed={model === n}
							onClick={() => {
								setModel(n);
								setPhoto(0);
							}}
						>
							{type} {n}
						</button>
					))}
				</div>
				<div className="pp-card pp-spread">
					<figure>
						<a href={modelImage(model, photo)} target="_blank" rel="noopener">
							<img
								loading="lazy"
								className={photo === 2 ? 'is-plan' : ''}
								src={modelImage(model, photo)}
								alt={type + ' ' + model + ' · ' + roomName(photo)}
							/>
						</a>
						<figcaption>{roomName(photo)}</figcaption>
					</figure>
					<div className="pp-model-copy">
						<p className="pp-section-kicker">
							{forSale} · {l('Étages 1 à 4', 'Floors 1 to 4', 'Plantas 1 a 4', 'الطوابق من 1 إلى 4')}
						</p>
						<h3>
							{type} {model}
						</h3>
						<strong>
							{labels.rooms[unit.rooms]} · {areaLabel(unit.area, language, 2)}
						</strong>
						<p>{composition(unit, language)}</p>
						<p>
							{lotLabel} <bdi dir="ltr">{group.map((a) => a.code).join(' · ')}</bdi>
						</p>
						<div className="pp-thumbs">
							{labels.images.map((_, i) => (
								<button
									key={i}
									type="button"
									aria-label={roomName(i)}
									aria-pressed={photo === i}
									onClick={() => setPhoto(i)}
								>
									<img loading="lazy" alt="" src={modelImage(model, i)} />
								</button>
							))}
						</div>
						<button className="pp-plan-link" type="button" onClick={() => setPhoto(2)}>
							{labels.images[2]}
						</button>
					</div>
				</div>
				<p className="pp-location-note">
					{l(
						'11 places de parking en sous-sol, vendues séparément.',
						'11 underground parking spaces, sold separately.',
						'11 plazas de aparcamiento en el sótano, vendidas por separado.',
						'11 موقفا للسيارات بالطابق السفلي تباع بشكل منفصل.',
					)}
				</p>
				<p className="pp-legal">
					{l(
						'Perspectives et plans indicatifs, non contractuels. Le mobilier, la décoration, les luminaires, les rideaux, les appareils électroménagers et les aménagements sur mesure ne sont pas compris dans le prix. Seule la notice descriptive annexée au contrat précise les prestations livrées.',
						'Renderings and plans are illustrative and nonbinding. Furniture, decor, lighting, curtains, appliances and custom fittings are excluded. The specifications attached to the contract define what is included.',
						'Imágenes y planos orientativos, sin valor contractual. El precio excluye muebles, decoración, lámparas, cortinas, electrodomésticos y elementos a medida. La memoria de calidades anexa al contrato define lo incluido.',
						'الصور والتصاميم توضيحية وغير تعاقدية. لا يشمل الثمن الأثاث والديكور والإنارة والستائر والأجهزة المنزلية والتجهيزات حسب الطلب. يحدد البيان الوصفي الملحق بالعقد ما يتم تسليمه.',
					)}
				</p>
				<p className="pp-legal">
					{l(
						'Les surfaces habitables sont établies d’après les plans du projet. Les balcons, terrasses et mezzanines sont comptés à part. Les surfaces définitives seront celles de l’état descriptif de division et des titres fonciers. Plans détaillés et notice descriptive sur demande.',
						'Living areas are based on the project plans. Balconies, terraces and mezzanines are measured separately. The division documents and title deeds determine the final areas. Detailed plans and specifications are available on request.',
						'Las superficies habitables se basan en los planos del proyecto. Los balcones, terrazas y entreplantas se contabilizan por separado. Las superficies definitivas serán las que consten en la división horizontal y los títulos de propiedad. Planos detallados y memoria de calidades disponibles previa solicitud.',
						'تستند المساحات السكنية إلى تصاميم المشروع. وتُحتسب الشرفات والتراسات والميزانين بشكل منفصل. تُعتمد المساحات النهائية الواردة في البيان الوصفي للتقسيم والرسوم العقارية. التصاميم المفصلة والبيان الوصفي متاحان عند الطلب.',
					)}
				</p>
				<div className="pp-actions">
					<a className="pp-btn pp-btn--primary" href="#visite">
						{l('Demander une visite', 'Request a viewing', 'Solicitar una visita', 'طلب زيارة')}
					</a>
				</div>
			</div>
		</section>
	);
};
