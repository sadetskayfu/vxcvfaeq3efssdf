import z from 'zod';
import { LOCAL_STORAGE_KEYS } from './local-storage-keys';

const LOCAL_STORAGE_DEFAULT_UPDATE_DELAY = 1000;

type DelayTimer = ReturnType<typeof setTimeout>;

const delayTimersMap: Map<string, DelayTimer> = new Map();

function clearDelayTimer(key: string) {
	const timer = delayTimersMap.get(key);

	if (timer !== undefined) {
		clearTimeout(timer);
	}

	delayTimersMap.delete(key);
}

export const keys = LOCAL_STORAGE_KEYS;

export function getKey(subKeys: string[]): string {
	if (subKeys.length === 0) {
		return LOCAL_STORAGE_KEYS.Base;
	}

	return `${subKeys.join('_')}`;
}

export function setItem<T>({
	item,
	key,
	delay = LOCAL_STORAGE_DEFAULT_UPDATE_DELAY,
	onError,
}: {
	item: T;
	key: string;
	delay?: number;
	onError?: (error: unknown) => void;
}) {
	clearDelayTimer(key);

	const write = () => {
		try {
			localStorage.setItem(key, JSON.stringify(item));
			delayTimersMap.delete(key);
		} catch (error) {
			delayTimersMap.delete(key);

			onError?.(error);
		}
	};

	if (delay > 0) {
		delayTimersMap.set(key, setTimeout(write, delay));
	} else {
		write();
	}
}

export function getItem<T>({
	key,
	zodSchema,
	clearOnError = true,
}: {
	key: string;
	zodSchema?: z.ZodType<T>;
	clearOnError?: boolean;
}): T | null {
	const stored = localStorage.getItem(key);

	if (!stored) {
		return null;
	}

	try {
		const parsed = JSON.parse(stored);

		if (!zodSchema) {
			return parsed;
		}

		const result = zodSchema.safeParse(parsed);

		if (result.success) {
			return result.data;
		} else {
			console.error(`Invalid data from local storage. Key: ${key}. Error: ${result.error}`);

			if (clearOnError) {
				localStorage.removeItem(key);
			}

			return null
		}
	} catch {
		console.error('Failed to parse JSON');

		if (clearOnError) {
			localStorage.removeItem(key);
		}

		return null;
	}
}

export function removeItem(key: string) {
	localStorage.removeItem(key);
}

export function clear() {
	localStorage.clear();
}

export function removeUnknownKeys() {
	const supportedKeys = Object.values(LOCAL_STORAGE_KEYS);

	for (const key of Object.keys(localStorage)) {
		const isSupported = supportedKeys.some(
			supported => key.startsWith(supported) || key.endsWith(supported)
		);

		if (!isSupported) {
			localStorage.removeItem(key);
		}
	}
}

export function removeKeys(str: string) {
	for (const key of Object.keys(localStorage)) {
		if (key.startsWith(str) || key.endsWith(str)) {
			localStorage.removeItem(key);
		}
	}
}
