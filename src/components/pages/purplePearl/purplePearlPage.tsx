'use client';

import { FloatingNewsletter, PurplePearlVisitForm } from '@/components/forms/websiteForms';
import { PurpleHeader, PurplePearlFooter } from '@/components/layouts/siteLayout';
import { ProjectCatalog } from './projectCatalog';
import { copyFor } from '@/data/purplePearl';
import { PurplePlans } from '@/components/pages/purplePearl/purplePlans';
import { useTranslation } from '@/contexts/languageContext';
import { translations } from '@/translations';
import type { PurplePearlPlan, SiteContact } from '@/types/siteTypes';

const purplePearlMapUrl = 'https://www.google.com/maps?q=35.7320958,-5.8016657&entry=gps';
const purplePearlMapEmbedUrl = 'https://www.google.com/maps?q=35.7320958,-5.8016657&output=embed';

export const PurplePearlPage = ({ plans, contact }: { plans: PurplePearlPlan[]; contact: SiteContact }) => {
	const { language, t } = useTranslation();
	const proximityWalk = translations[language].purple.proximityWalk.map(
		([label, value]) => [String(label), String(value)] as [string, string],
	);
	const proximityDrive = translations[language].purple.proximityDrive.map(
		([label, value]) => [String(label), String(value)] as [string, string],
	);
	const arrow = language === 'ar' ? '←' : '→';

	return (
		<>
			<PurpleHeader />
			<main className="pp-redesign">
				<section className="pp-hero" aria-label="Purple Pearl">
					<div className="pp-container pp-hero-grid">
						<div className="pp-hero-copy">
							<p className="pp-eyebrow">{t('purple.heroLabel')}</p>
							<h1 className="pp-hero-title">
								Purple <br />
								Pearl
							</h1>
							<p className="pp-hero-text">{t('purple.heroCopy')}</p>
							<div className="pp-actions">
								<a className="pp-btn pp-btn--primary" href="#appartements">
									{copyFor(language)(
										'Appartements et prix',
										'Apartments and prices',
										'Apartamentos y precios',
										'الشقق والأثمنة',
									)}{' '}
									<span aria-hidden="true">{arrow}</span>
								</a>
								<a className="pp-btn pp-btn--secondary" href="#voir-projet">
									{t('purple.viewProject')} <span aria-hidden="true">{arrow}</span>
								</a>
								<a className="pp-btn pp-btn--secondary" href="#plans">
									{t('purple.viewPlans')} <span aria-hidden="true">{arrow}</span>
								</a>
							</div>
						</div>
					</div>
				</section>
				<section className="pp-section pp-about-section" id="voir-projet">
					<div className="pp-container">
						<div className="pp-card pp-about-card">
							<div className="pp-card-copy">
								<p className="pp-section-kicker">{t('purple.description')}</p>
								<p>{t('purple.descriptionCopy')}</p>
							</div>
							<div className="pp-stats">
								<div className="pp-stat">
									<span aria-hidden="true">⌂</span>
									<strong>{t('purple.surfaceValue')}</strong>
									<small>{t('purple.surfaceLabel')}</small>
								</div>
								<div className="pp-stat">
									<span aria-hidden="true">◷</span>
									<strong>2026</strong>
									<small>{t('purple.yearLabel')}</small>
								</div>
							</div>
						</div>
					</div>
				</section>
				<ProjectCatalog />
				<section className="pp-section pp-section--compact pp-location-section" id="adresse">
					<div className="pp-container pp-location-grid">
						<div className="pp-card pp-info-card">
							<p className="pp-section-kicker">{t('purple.address')}</p>
							<h2>{t('purple.addressPlace')}</h2>
							<p>{t('purple.addressCopy')}</p>
							<div className="pp-map-preview">
								<iframe
									loading="lazy"
									referrerPolicy="no-referrer-when-downgrade"
									src={purplePearlMapEmbedUrl}
									title={t('purple.map')}
								/>
							</div>
							<a className="pp-map-btn" href={purplePearlMapUrl} target="_blank" rel="noopener">
								{t('purple.map')} <span aria-hidden="true">↗</span>
							</a>
						</div>
						<div className="pp-card pp-proximity" id="proximite">
							<p className="pp-section-kicker">{t('purple.proximity')}</p>
							<div className="pp-proximity-grid">
								<div className="pp-near-card">
									<NearColumn title={t('purple.walk')} items={proximityWalk} />
								</div>
								<div className="pp-near-card">
									<NearColumn title={t('purple.drive')} items={proximityDrive} />
								</div>
							</div>
						</div>
					</div>
				</section>
				<section className="pp-section pp-section--compact" id="plans">
					<div className="pp-container">
						<h2 className="pp-title-line">{t('purple.plans')}</h2>
						<div className="pp-card pp-plans-card">
							<PurplePlans plans={plans} />
						</div>
					</div>
				</section>
				<section className="pp-section pp-section--compact pp-video-section" id="video">
					<div className="pp-container">
						<h2 className="pp-title-line">{t('purple.video')}</h2>
						<div className="pp-video-grid">
							<div className="pp-card pp-video-card">
								<iframe
									src="https://www.youtube-nocookie.com/embed/l-_eXEqcSIo"
									title={t('purple.video')}
									loading="lazy"
									allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
									allowFullScreen
								/>
							</div>
							<div className="pp-card pp-video-copy">
								<p className="pp-video-lead">{t('purple.videoIntro')}</p>
								<p>{t('purple.videoDescription')}</p>
							</div>
						</div>
					</div>
				</section>
				<section className="pp-section pp-section--compact" id="visite">
					<div className="pp-container">
						<h2 className="pp-title-line">{t('purple.visit')}</h2>
						<div className="pp-card pp-form-card">
							<PurplePearlVisitForm />
						</div>
					</div>
				</section>
			</main>
			<FloatingNewsletter variant="purple" />
			<PurplePearlFooter contact={contact} />
		</>
	);
};

const NearColumn = ({ title, items }: { title: string; items: [string, string][] }) => (
	<div className="near-col">
		<h3>{title}</h3>
		{items.map(([label, value]) => (
			<div className="near-row" key={label}>
				<strong>{label}</strong>
				<span>{value}</span>
			</div>
		))}
	</div>
);
