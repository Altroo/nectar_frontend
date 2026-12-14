import { useEffect, useState } from 'react';

export const readFavoriteIds = (key: string): Set<number> => {
	try {
		const stored = JSON.parse(window.localStorage.getItem(key) ?? '[]');
		return new Set(Array.isArray(stored) ? stored.filter((id): id is number => typeof id === 'number') : []);
	} catch {
		try {
			window.localStorage.removeItem(key);
		} catch {
			// Favorites remain usable until the page is closed if storage is unavailable.
		}
		return new Set();
	}
};

export const writeFavoriteIds = (key: string, ids: Set<number>) => {
	try {
		window.localStorage.setItem(key, JSON.stringify(Array.from(ids)));
	} catch {
		// Favorites remain usable until the page is closed if storage is unavailable.
	}
};

// Keep the controls disabled until hydration restores the corresponding list.
// Save on the click itself so immediate navigation cannot lose the last change.
export const useFavorites = (key: string) => {
	const [saved, setSaved] = useState<{ key: string; ids: Set<number> } | null>(null);

	useEffect(() => {
		const restore = () => setSaved({ key, ids: readFavoriteIds(key) });
		const onStorage = (event: StorageEvent) => {
			if (event.key === key || event.key === null) restore();
		};
		const timer = window.setTimeout(restore, 0);
		window.addEventListener('storage', onStorage);
		return () => {
			window.clearTimeout(timer);
			window.removeEventListener('storage', onStorage);
		};
	}, [key]);

	const favoriteIds = saved?.key === key ? saved.ids : undefined;
	const toggleFavorite = (id: number) => {
		if (!favoriteIds) return;
		const ids = new Set(favoriteIds);
		if (ids.has(id)) ids.delete(id);
		else ids.add(id);
		writeFavoriteIds(key, ids);
		setSaved({ key, ids });
	};

	return { favoriteIds, toggleFavorite };
};
