import type { SiteContact } from '@/types/siteTypes';

export const PhoneLinks = ({ contact }: { contact: SiteContact }) => (
	<span dir="ltr" className="phone-links">
		{contact.phone_display.split('/').map((phone) => {
			const digits = phone.replace(/\D/g, '').replace(/^0/, '212');
			return (
				<a key={phone} href={'tel:+' + digits}>
					{phone.trim()}
				</a>
			);
		})}
	</span>
);
