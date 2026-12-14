'use client';

import type { SearchRow } from '@/utils/catalog';
import { PropertySearch } from './propertySearch';
import { PhoneLinks } from '@/components/layouts/phoneLinks';
import { localizedPath } from '@/utils/locale';
import type { CSSProperties } from 'react';
import { ContactForm, FloatingNewsletter } from '@/components/forms/websiteForms';
import { LinkedFooter, MainHeader } from '@/components/layouts/siteLayout';
import { HomeProcessSection } from '@/components/pages/home/homeProcess';
import { useTranslation } from '@/contexts/languageContext';
import { localizeContact, localizeGuidePlace, localizeTestimonial } from '@/translations';
import type { GuidePlace, SiteContent, Testimonial } from '@/types/siteTypes';
import { copyFor } from '@/data/purplePearl';
import { agency, contactEmail } from '@/data/rawData';

export const HomePage = ({
	content,
	reference,
	project,
	propertyType,
}: {
	content: Pick<SiteContent, 'testimonials' | 'guidePlaces' | 'contact'> & { properties: SearchRow[] };
	reference?: string;
	project?: string;
	propertyType?: string;
}) => {
	const { language, t } = useTranslation();
	const l = copyFor(language);
	const guidePlaces = [...content.guidePlaces].sort((a, b) => a.sort_order - b.sort_order);
	const featuredMonument = guidePlaces.find((place) => place.section === 'monuments');
	const featuredMuseum = guidePlaces.find((place) => place.section === 'musees');
	const localizedFeaturedMonument = featuredMonument ? localizeGuidePlace(language, featuredMonument) : undefined;
	const localizedFeaturedMuseum = featuredMuseum ? localizeGuidePlace(language, featuredMuseum) : undefined;
	const contact = localizeContact(language, content.contact);
	const testimonials = content.testimonials.map((testimonial) => localizeTestimonial(language, testimonial));

	return (
		<>
			<MainHeader />
			<section className="sunset-hero" id="agence">
				<div aria-hidden="true" className="sunset-hero-media">
					<span
						className="sunset-hero__slide"
						style={{ '--hero-image': "url('/hero-tanger-sunset.webp')" } as CSSProperties}
					/>
					<span
						className="sunset-hero__slide"
						style={{ '--hero-image': "url('/assets/hero-tanger-drone-02.webp')" } as CSSProperties}
					/>
				</div>
				<div className="sunset-content">
					<p className="sunset-kicker">{t('home.heroKicker')}</p>
					<h1>{t('home.heroTitle')}</h1>
					<div className="sunset-line" />
					<p className="sunset-subtitle">{t('home.heroSubtitle')}</p>
					<a className="sunset-main-btn" href="#contact">
						{t('home.appointment')} <span aria-hidden="true">{language === 'ar' ? '←' : '→'}</span>
					</a>
				</div>
				<PropertySearch properties={content.properties} />
			</section>
			<section className="intro about-premium" id="apropos">
				<div className="about-premium__inner">
					<div className="about-premium__content">
						<span className="section-kicker">{t('home.aboutKicker')}</span>
						<h2>{t('home.aboutTitle')}</h2>
						<p>{t('home.aboutCopy1')}</p>
						<p>{t('home.aboutCopy2')}</p>
						<div aria-label={t('home.statsAria')} className="about-stats">
							<div className="about-stat">
								<strong dir="ltr">120+</strong>
								<span>{t('home.statSold')}</span>
							</div>
							<div className="about-stat">
								<strong dir="ltr">22</strong>
								<span>{t('home.statExperience')}</span>
							</div>
							<div className="about-stat">
								<strong dir="ltr">{language === 'fr' ? '100 %' : '100%'}</strong>
								<span>{t('home.statSatisfaction')}</span>
							</div>
						</div>
					</div>
					<div aria-label={t('home.aboutImageAria')} className="about-premium__visual">
						<img
							alt={t('home.aboutImageAlt')}
							className="nectar-about-office-image"
							loading="lazy"
							src="/assets/nectar-residence.webp"
						/>
					</div>
				</div>
			</section>
			<HomeProcessSection />
			<section className="purple-pearl-section" id="purple-pearl">
				<div className="purple-pearl-inner">
					<span className="purple-pearl-kicker">{t('home.purpleKicker')}</span>
					<div className="purple-pearl-content">
						<h2>Purple Pearl</h2>
						<p>{t('home.purpleCopy')}</p>
						<a className="purple-pearl-btn" href={localizedPath(language, '/purple-pearl')}>
							{t('home.purpleCta')} <span aria-hidden="true">{language === 'ar' ? '←' : '→'}</span>
						</a>
					</div>
				</div>
			</section>
			<section className="guide-section" id="guide">
				<div className="guide-section__inner">
					<div className="guide-section__head">
						<span className="guide-section__kicker">{t('home.guideKicker')}</span>
						<div className="guide-section__title">
							<h2>{t('home.guideTitle')}</h2>
							<p>{t('home.guideCopy')}</p>
							<a className="guide-cta" href={localizedPath(language, '/guide-tanger')}>
								{t('home.guideCta')} <span aria-hidden="true">{language === 'ar' ? '←' : '→'}</span>
							</a>
						</div>
					</div>
					<div className="guide-cards">
						<GuideCard
							href={localizedPath(language, '/guide-tanger#monuments')}
							className={getGuideCardClassName('guide-card guide-card--cap', featuredMonument)}
							label={`01 · ${t('home.recMonumentsLabel')}`}
							title={localizedFeaturedMonument?.title ?? t('home.recMonumentsTitle')}
							copy={localizedFeaturedMonument?.description ?? t('home.recMonumentsCopy')}
							image={optimizedGuideImage(featuredMonument?.image)}
							imagePosition="right center"
						/>
						<GuideCard
							href={localizedPath(language, '/guide-tanger#musees')}
							className={getGuideCardClassName('guide-card guide-card--medina', featuredMuseum)}
							label={`02 · ${t('home.recMuseumsLabel')}`}
							title={localizedFeaturedMuseum?.title ?? t('home.recMuseumsTitle')}
							copy={localizedFeaturedMuseum?.description ?? t('home.recMuseumsCopy')}
							image={optimizedGuideImage(featuredMuseum?.image)}
						/>
						<GuideCard
							href={localizedPath(language, '/guide-tanger#itineraires')}
							className="guide-card guide-card--cafe guide-card--data"
							image="/guide-photos/monuments/la-medina-de-tanger.webp"
							label={`03 · ${t('guide.itineraryNav')}`}
							title={t('home.guideItineraryTitle')}
							copy={t('home.guideItineraryCopy')}
						/>
					</div>
					<div className="guide-recommendations">
						<GuideRecommendation
							label={t('home.recMonumentsLabel')}
							title={t('home.recMonumentsTitle')}
							copy={t('home.recMonumentsCopy')}
						/>
						<GuideRecommendation
							label={t('home.recMuseumsLabel')}
							title={t('home.recMuseumsTitle')}
							copy={t('home.recMuseumsCopy')}
						/>
						<GuideRecommendation
							label={t('home.recServiceLabel')}
							title={t('home.recServiceTitle')}
							copy={t('home.recServiceCopy')}
						/>
					</div>
				</div>
			</section>
			<section className="contact-photo-exact" id="contact">
				<div className="contact-photo-wrap">
					<div className="contact-photo-top">
						<span className="contact-photo-kicker">{t('home.contactKicker')}</span>
						<div className="contact-photo-title">
							<h2>{t('home.contactTitle')}</h2>
							<p>{t('home.contactCopy')}</p>
						</div>
					</div>
					<div className="contact-photo-body">
						<ContactForm reference={reference} project={project} propertyType={propertyType} />
						<aside className="contact-photo-rdv">
							<span>{t('home.directKicker')}</span>
							<h3>{t('home.directTitle')}</h3>
							<p>{t('home.directCopy')}</p>
							<div className="contact-direct-card">
								<h4>{language === 'ar' ? 'نكتار للعقار' : 'Nectar immobilière'}</h4>
								<div className="contact-direct-item">
									<span>{t('home.address')}</span>
									<div>
										<strong>{contact.address}</strong>
										<a className="agency-map-link" href={agency.profile} target="_blank" rel="noopener">
											{l('Voir sur Google Maps', 'View on Google Maps', 'Ver en Google Maps', 'عرض على خرائط Google')}
										</a>
									</div>
								</div>
								<div className="contact-direct-item">
									<span>{l('Horaires', 'Hours', 'Horario', 'أوقات العمل')}</span>
									<strong className="agency-hours">
										{l('Lun. au ven.', 'Mon to Fri', 'Lun. a vie.', 'الاثنين إلى الجمعة')} <bdi dir="ltr">10:00 - 17:00</bdi><br />
										{l('Samedi', 'Saturday', 'Sábado', 'السبت')} <bdi dir="ltr">10:00 - 14:00</bdi><br />
										{l('Fermé le dimanche', 'Closed on Sundays', 'Domingo cerrado', 'مغلق يوم الأحد')}
									</strong>
								</div>
								<div className="contact-direct-item">
									<span>{t('home.phone')}</span>
									<PhoneLinks contact={contact} />
								</div>
								<div className="contact-direct-item">
									<span>{t('home.email')}</span>
									<a href={`mailto:${contactEmail}`}>{contactEmail}</a>
								</div>
								<iframe
									className="agency-map"
									title={l('Plan d’accès à l’agence', 'Agency location', 'Ubicación de la agencia', 'موقع الوكالة')}
									loading="lazy"
									referrerPolicy="no-referrer-when-downgrade"
									src={agency.map + '&hl=' + language}
								/>
							</div>
						</aside>
					</div>
				</div>
			</section>
			<section className="testimonials-section" id="temoignages">
				<div className="nectar-section-inner">
					<div className="nectar-section-head">
						<span className="nectar-section-kicker">{t('home.testimonialsKicker')}</span>
						<div className="nectar-section-title">
							<h2>{t('home.testimonialsTitle')}</h2>
							<p>{t('home.testimonialsCopy')}</p>
							{testimonials.filter(review => review.sourceUrl).map(review => (
								<a key={review.id} className="review-source" href={review.sourceUrl} target="_blank" rel="noopener">
									{l(`Avis de ${review.client_name} sur Booking.com`, `${review.client_name}’s review on Booking.com`, `Opinión de ${review.client_name} en Booking.com`, `تقييم ${review.client_name} على Booking.com`)}
								</a>
							))}
						</div>
					</div>
					<div className="testimonials-grid hilton-reviews-grid">
						{[...testimonials, ...testimonials].map((testimonial, index) => (
							<TestimonialCard key={`${testimonial.id}-${index}`} testimonial={testimonial} duplicate={index >= testimonials.length} />
						))}
					</div>
				</div>
			</section>
			<FloatingNewsletter />
			<LinkedFooter contact={content.contact} />
		</>
	);
};

const getGuideCardClassName = (baseClassName: string, place?: GuidePlace) =>
	place?.image ? `${baseClassName} guide-card--data` : baseClassName;

const getGuideCardStyle = (image?: string, imagePosition?: string): CSSProperties | undefined =>
	image
		? ({
				'--guide-card-image': `url(${JSON.stringify(image)})`,
				'--guide-card-position': imagePosition,
			} as CSSProperties)
		: undefined;

const GuideCard = ({
	href,
	className,
	label,
	title,
	copy,
	image,
	imagePosition,
}: {
	href: string;
	className: string;
	label: string;
	title: string;
	copy: string;
	image?: string;
	imagePosition?: string;
}) => (
	<a aria-label={title} className={className} href={href} style={getGuideCardStyle(image, imagePosition)}>
		<div className="guide-card__content">
			<span>{label}</span>
			<h3>{title}</h3>
			<p>{copy}</p>
		</div>
	</a>
);

const GuideRecommendation = ({ label, title, copy }: { label: string; title: string; copy: string }) => (
	<div className="guide-rec">
		<span>{label}</span>
		<h3>{title}</h3>
		<p>{copy}</p>
	</div>
);

const TestimonialCard = ({ testimonial, duplicate }: { testimonial: Testimonial; duplicate: boolean }) => (
	<article
		aria-hidden={duplicate || undefined}
		className={`testimonial-card hilton-review-card${testimonial.highlight_city_center ? ' city-center-review-card' : ''}`}
	>
		<div className="testimonial-stars">{testimonial.rating}</div>
		<blockquote>« {testimonial.quote} »</blockquote>
		<footer>
			<strong>{testimonial.client_name}</strong>
			<span>{testimonial.details}</span>
		</footer>
	</article>
);

const optimizedGuideImage = (url?: string) =>
	['/guide-photos/musees/musee-legation-americaine.jpg', '/guide-photos/monuments/la-kasbah-de-tanger.jpg'].includes(
		url ?? '',
	)
		? url?.replace('.jpg', '.webp')
		: url;
