import { sameGuide } from '../core/guide';
import type { Guide } from '../core/guide';

export type GuideStore = {
	get(): readonly Guide[];
	set(guides: readonly Guide[]): void;
	subscribe(listener: () => void): () => void;
};

/** Отдельное хранилище, чтобы при drag перерисовывался только слой с линиями. */
export function createGuideStore(): GuideStore {
	let current: readonly Guide[] = [];
	const listeners = new Set<() => void>();

	return {
		get: () => current,
		set(next) {
			if (next.length === current.length && next.every((g, i) => sameGuide(g, current[i]))) return;
			current = next;
			listeners.forEach(listener => listener());
		},
		subscribe(listener) {
			listeners.add(listener);
			return () => void listeners.delete(listener);
		},
	};
}
