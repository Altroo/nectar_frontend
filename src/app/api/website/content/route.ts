import type { SiteContent } from '@/types/siteTypes';
import { getApi } from '@/utils/apiHelpers';
import { allowAnyInstance } from '@/utils/helpers';
import { WEBSITE_CONTENT_API } from '@/utils/routes';

export async function GET(): Promise<Response> {
	try {
		const response = await getApi<SiteContent>(WEBSITE_CONTENT_API, allowAnyInstance());
		// The upstream rental amounts are expired. Keep them out of both HTML and the public response.
		const properties = response.data.properties.map((p) =>
			p.transaction === 'rent' && p.property_type === 'apartment' ? { ...p, price: '', price_note: '' } : p,
		);
		return Response.json(
			{ ...response.data, properties },
			{
				status: response.status,
				headers: { 'Cache-Control': 'no-store' },
			},
		);
	} catch {
		return Response.json({ detail: 'Website content is unavailable.' }, { status: 502 });
	}
}
