import { readImageBlob } from './opfs';

const objectUrls = new Map<string, string>();
const pendingObjectUrls = new Map<string, Promise<string>>();

/**
 * Object URL for a stored bitmap.
 *
 * URLs are cached for the session: a board can show the same picture many times
 * through history and re-renders, and each read would otherwise hit the file
 * system again. Call `forgetImageObjectUrl` when an asset is replaced or
 * removed, otherwise the URL — and the bitmap behind it — stays alive.
 */
export async function getImageObjectUrl(assetId: string): Promise<string> {
	const cachedUrl = objectUrls.get(assetId);

	if (cachedUrl) {
		return cachedUrl;
	}

	const pendingUrl = pendingObjectUrls.get(assetId);

	if (pendingUrl) {
		return pendingUrl;
	}

	const request = readImageBlob(assetId)
		.then(blob => {
			if (!blob) {
				throw new Error(`The image asset is missing: ${assetId}`);
			}

			const objectUrl = URL.createObjectURL(blob);

			objectUrls.set(assetId, objectUrl);

			return objectUrl;
		})
		.finally(() => {
			pendingObjectUrls.delete(assetId);
		});

	pendingObjectUrls.set(assetId, request);

	return request;
}

export function forgetImageObjectUrl(assetId: string): void {
	const objectUrl = objectUrls.get(assetId);

	if (objectUrl) {
		URL.revokeObjectURL(objectUrl);
		objectUrls.delete(assetId);
	}
}
