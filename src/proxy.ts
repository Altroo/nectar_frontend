import { NextResponse, type NextRequest } from 'next/server';
import { unprefixed } from '@/utils/locale';

// The unprefixed pages always serve French, including to returning visitors and crawlers.
export function proxy(request: NextRequest) {
	const path = request.nextUrl.pathname;
	const bare = unprefixed(path);
	const headers = new Headers(request.headers);
	headers.set('x-nectar-language', path === bare ? 'fr' : path.slice(1, 3));
	headers.set('x-nectar-path', bare);
	return NextResponse.next({ request: { headers } });
}
export const config = { matcher: ['/((?!api/|_next/|.*\\..*).*)'] };
