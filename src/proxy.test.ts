/** @jest-environment node */
import { NextRequest } from 'next/server';
import { proxy } from '@/proxy';

it.each([
	['/', 'fr', '/'],
	['/ar', 'ar', '/'],
	['/es/vente-local', 'es', '/vente-local'],
	['/en/bien/purple-pearl-m1', 'en', '/bien/purple-pearl-m1'],
	['/enough', 'fr', '/enough'],
])('sets the language and path from %s', (path, locale, bare) => {
	const result = proxy(
		new NextRequest('https://nectar.ma' + path, { headers: { 'x-nectar-language': 'es', cookie: 'nectar_lang=es' } }),
	);
	expect(result.headers.get('x-middleware-request-x-nectar-language')).toBe(locale);
	expect(result.headers.get('x-middleware-request-x-nectar-path')).toBe(bare);
	expect(result.headers.get('x-middleware-rewrite')).toBeNull();
});
