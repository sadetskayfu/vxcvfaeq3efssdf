/**
 * Asks the browser to keep this origin's storage instead of evicting it when the
 * disk runs low. Without a server there is no backup, so losing the file system
 * means losing the pictures.
 */
export async function requestPersistentStorage(): Promise<boolean> {
	try {
		if (await navigator.storage?.persisted?.()) {
			return true;
		}

		return (await navigator.storage?.persist?.()) ?? false;
	} catch {
		return false;
	}
}

/**
 * How much of the origin quota is in use, for a storage indicator.
 */
export async function getStorageEstimate(): Promise<{ usage: number; quota: number } | null> {
	try {
		const estimate = await navigator.storage?.estimate?.();

		if (typeof estimate?.usage !== 'number' || typeof estimate.quota !== 'number') {
			return null;
		}

		return { usage: estimate.usage, quota: estimate.quota };
	} catch {
		return null;
	}
}
