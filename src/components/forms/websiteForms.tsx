'use client';

import { type FormEvent, useEffect, useRef, useState } from 'react';
import { useTranslation } from '@/contexts/languageContext';
import { postWebsiteForm } from '@/utils/websiteApi';
import { contactEmail, newsletterEmail } from '@/data/rawData';

type Status = 'idle' | 'sending' | 'success' | 'error';

const formValue = (form: HTMLFormElement, name: string) => String(new FormData(form).get(name) || '');
const newsletterKey = 'nectar-newsletter-dismissed';
const rememberNewsletter = () => {
	try {
		window.localStorage.setItem(newsletterKey, '1');
	} catch {
		/* Storage may be disabled. */
	}
};

export const ContactForm = ({
	reference,
	project,
	propertyType,
}: {
	reference?: string;
	project?: string;
	propertyType?: string;
}) => {
	const [status, setStatus] = useState<Status>('idle');
	const { language, t } = useTranslation();

	const submit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const form = event.currentTarget;
		setStatus('sending');
		try {
			await postWebsiteForm('contact-requests', {
				full_name: formValue(form, 'full_name'),
				phone: formValue(form, 'phone'),
				email: formValue(form, 'email'),
				project: formValue(form, 'project'),
				property_type: formValue(form, 'property_type'),
				budget: formValue(form, 'budget'),
				preferred_date: formValue(form, 'preferred_date') || null,
				preferred_time: formValue(form, 'preferred_time'),
				appointment_mode: formValue(form, 'appointment_mode'),
				message: formValue(form, 'message'),
			});
			form.reset();
			setStatus('success');
		} catch {
			setStatus('error');
		}
	};

	return (
		<form className="contact-photo-form" data-recipient-email={contactEmail} onSubmit={submit}>
			<div className="field">
				<label>{t('forms.contact.fullName')}</label>
				<input name="full_name" placeholder={t('forms.contact.namePlaceholder')} type="text" required />
			</div>
			<div className="field">
				<label>{t('forms.contact.phone')}</label>
				<input dir="ltr" inputMode="tel" name="phone" placeholder="06 00 00 00 00" type="tel" required />
			</div>
			<div className="field">
				<label>{t('forms.contact.email')}</label>
				<input dir="ltr" name="email" placeholder={t('forms.contact.emailPlaceholder')} type="email" />
			</div>
			<div className="field">
				<label>{t('forms.contact.project')}</label>
				<select
					name="project"
					defaultValue={
						project === 'rent' ? t('forms.contact.projects.2') : project === 'event' ? t('nav.event') : undefined
					}
				>
					{project === 'event' && <option>{t('nav.event')}</option>}
					{[0, 1, 2].map((index) => (
						<option key={index}>{t(`forms.contact.projects.${index}`)}</option>
					))}
				</select>
			</div>
			<div className="field">
				<label>{t('forms.contact.propertyType')}</label>
				<select
					name="property_type"
					defaultValue={propertyType === 'commercial' ? t('forms.contact.propertyTypes.4') : undefined}
				>
					{[0, 1, 2, 3, 4].map((index) => (
						<option key={index}>{t(`forms.contact.propertyTypes.${index}`)}</option>
					))}
				</select>
			</div>
			<div className="field">
				<label>{t('forms.contact.budget')}</label>
				<input
					dir="ltr"
					inputMode="numeric"
					name="budget"
					placeholder={t('forms.contact.budgetPlaceholder')}
					type="text"
				/>
			</div>
			<div className="form-rdv-title">
				<span>{t('forms.contact.appointment')}</span>
				<strong>{t('forms.contact.bookSlot')}</strong>
			</div>
			<div className="field">
				<label>{t('forms.contact.date')}</label>
				<input dir="ltr" name="preferred_date" type="date" />
			</div>
			<div className="field">
				<label>{t('forms.contact.time')}</label>
				<select dir="ltr" name="preferred_time">
					<option>10:00</option>
					<option>11:30</option>
					<option>14:00</option>
					<option>15:30</option>
					<option>17:00</option>
				</select>
			</div>
			<div className="field field-full">
				<label>{t('forms.contact.mode')}</label>
				<select name="appointment_mode">
					{[0, 1, 2, 3].map((index) => (
						<option key={index}>{t(`forms.contact.modes.${index}`)}</option>
					))}
				</select>
			</div>
			<div className="field field-full message-field">
				<label>{t('forms.contact.message')}</label>
				<textarea
					defaultValue={reference}
					name="message"
					placeholder={t('forms.contact.messagePlaceholder')}
					rows={5}
				/>
			</div>
			<button className="contact-photo-btn" disabled={status === 'sending'} type="submit">
				{t('forms.contact.submit')} <span>{language === 'ar' ? '←' : '→'}</span>
			</button>
			{status !== 'idle' ? (
				<p className={status === 'error' ? 'form-status is-error' : 'form-status'}>{t(`forms.status.${status}`)}</p>
			) : null}
		</form>
	);
};

export const NewsletterForm = ({ source = 'home-floating' }: { source?: string }) => {
	const [status, setStatus] = useState<Status>('idle');
	const { t } = useTranslation();

	const submit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const form = event.currentTarget;
		setStatus('sending');
		try {
			await postWebsiteForm('newsletter', {
				email: formValue(form, 'email'),
				source,
			});
			rememberNewsletter();
			form.reset();
			setStatus('success');
		} catch {
			setStatus('error');
		}
	};

	return (
		<form className="nectar-floating-newsletter__form" data-recipient-email={newsletterEmail} onSubmit={submit}>
			<input
				className="nectar-floating-newsletter__input"
				name="email"
				placeholder={t('forms.newsletter.placeholder')}
				type="email"
				required
			/>
			<button className="nectar-floating-newsletter__submit" disabled={status === 'sending'} type="submit">
				{t('forms.newsletter.submit')}
			</button>
			{status !== 'idle' ? (
				<p className={status === 'error' ? 'form-status is-error' : 'form-status'}>{t(`forms.status.${status}`)}</p>
			) : null}
		</form>
	);
};

export const FloatingNewsletter = ({ variant = 'default' }: { variant?: 'default' | 'purple' }) => {
	const [isVisible, setIsVisible] = useState(false);
	const dismissed = useRef(false);
	useEffect(() => {
		try {
			if (window.localStorage.getItem(newsletterKey)) return;
		} catch {
			/* Use in-memory dismissal. */
		}
		const update = () => {
			const hero = document.querySelector('.sunset-hero, .pp-hero');
			const pastHero = hero ? hero.getBoundingClientRect().bottom < 0 : window.scrollY > window.innerHeight;
			if (pastHero && !dismissed.current) {
				setIsVisible(true);
				window.removeEventListener('scroll', update);
			}
		};
		window.addEventListener('scroll', update, { passive: true });
		return () => window.removeEventListener('scroll', update);
	}, []);
	const { t } = useTranslation();

	if (!isVisible) {
		return null;
	}

	return (
		<div
			aria-live="polite"
			className={`nectar-floating-newsletter is-visible${variant === 'purple' ? ' nectar-floating-newsletter--purple' : ''}`}
			id="floating-newsletter"
		>
			<div className="nectar-floating-newsletter__inner">
				<button
					aria-label={t('forms.newsletter.close')}
					className="nectar-floating-newsletter__close"
					type="button"
					onClick={() => {
						dismissed.current = true;
						rememberNewsletter();
						setIsVisible(false);
					}}
				>
					×
				</button>
				<span className="nectar-floating-newsletter__eyebrow">{t('forms.newsletter.eyebrow')}</span>
				<h3 className="nectar-floating-newsletter__title">{t('forms.newsletter.title')}</h3>
				<p className="nectar-floating-newsletter__text">{t('forms.newsletter.copy')}</p>
				<NewsletterForm source={variant === 'purple' ? 'purple-pearl' : 'home-floating'} />
				<p className="nectar-floating-newsletter__privacy">
					<span>{t('forms.newsletter.privacy')}</span>
				</p>
			</div>
		</div>
	);
};

export const PurplePearlVisitForm = () => {
	const [status, setStatus] = useState<Status>('idle');
	const { t } = useTranslation();

	const submit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const form = event.currentTarget;
		setStatus('sending');
		try {
			await postWebsiteForm('purple-pearl-visits', {
				visit_type: formValue(form, 'visit_type'),
				preferred_date: formValue(form, 'preferred_date') || null,
				preferred_time: formValue(form, 'preferred_time'),
				full_name: formValue(form, 'full_name'),
				phone: formValue(form, 'phone'),
				email: formValue(form, 'email'),
				message: formValue(form, 'message'),
				consent: new FormData(form).get('consent') === 'on',
			});
			form.reset();
			setStatus('success');
		} catch {
			setStatus('error');
		}
	};

	return (
		<form onSubmit={submit}>
			<div className="visit-grid">
				<div className="field">
					<label htmlFor="visit_type">{t('forms.visit.type')}</label>
					<select id="visit_type" name="visit_type">
						<option>{t('forms.visit.select')}</option>
						<option>{t('forms.visit.projectVisit')}</option>
						<option>{t('forms.visit.consultation')}</option>
						<option>{t('forms.visit.infoRequest')}</option>
					</select>
				</div>
				<div className="field">
					<label htmlFor="preferred_date">{t('forms.visit.date')}</label>
					<input dir="ltr" id="preferred_date" name="preferred_date" type="date" />
				</div>
				<div className="field">
					<label htmlFor="preferred_time">{t('forms.visit.time')}</label>
					<select dir="ltr" id="preferred_time" name="preferred_time">
						<option>10:00</option>
						<option>12:00</option>
						<option>15:00</option>
						<option>17:00</option>
					</select>
				</div>
				<div className="field">
					<label htmlFor="full_name">{t('forms.visit.fullName')}</label>
					<input id="full_name" name="full_name" placeholder={t('forms.visit.namePlaceholder')} type="text" required />
				</div>
				<div className="field">
					<label htmlFor="phone">{t('forms.visit.phone')}</label>
					<input
						dir="ltr"
						id="phone"
						inputMode="tel"
						name="phone"
						placeholder={t('forms.visit.phonePlaceholder')}
						type="tel"
						required
					/>
				</div>
				<div className="field">
					<label htmlFor="email">{t('forms.visit.email')}</label>
					<input dir="ltr" id="email" name="email" placeholder={t('forms.visit.emailPlaceholder')} type="email" />
				</div>
				<div className="field full">
					<label htmlFor="message">{t('forms.visit.message')}</label>
					<textarea id="message" name="message" placeholder={t('forms.visit.messagePlaceholder')} />
				</div>
				<div className="field full">
					<label className="check-wrap">
						<input name="consent" type="checkbox" /> <span>{t('forms.visit.consent')}</span>
					</label>
				</div>
				<div className="field full">
					<button className="submit-btn" disabled={status === 'sending'} type="submit">
						{t('forms.visit.submit')}
					</button>
					{status !== 'idle' ? (
						<p className={status === 'error' ? 'form-status is-error' : 'form-status'}>{t(`forms.status.${status}`)}</p>
					) : null}
				</div>
			</div>
		</form>
	);
};
