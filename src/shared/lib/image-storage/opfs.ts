import { v4 } from 'uuid';

const IMAGES_DIRECTORY_NAME = 'images';

/**
 * The origin private file system is the only place a board without a server can
 * keep real files: the data survives reloads, and it counts against the origin
 * quota (hundreds of megabytes) instead of the few megabytes of localStorage.
 *
 * Note that OPFS is not available everywhere — some browsers refuse it in
 * private mode — so every entry point here degrades gracefully.
 */
async function getImagesDirectory(): Promise<FileSystemDirectoryHandle> {
	const root = await navigator.storage.getDirectory();
	
	return root.getDirectoryHandle(IMAGES_DIRECTORY_NAME, { create: true });
}

export async function isImageStorageAvailable(): Promise<boolean> {
	try {
		await getImagesDirectory();

		return true;
	} catch {
		return false;
	}
}

export async function writeImageBlob(assetId: string, blob: Blob): Promise<void> {
	const directory = await getImagesDirectory();
	const handle = await directory.getFileHandle(assetId, { create: true });
	const writable = await handle.createWritable();

	await writable.write(blob);
	await writable.close();
}

export async function readImageBlob(assetId: string): Promise<Blob | null> {
	try {
		const directory = await getImagesDirectory();
		const handle = await directory.getFileHandle(assetId);

		return await handle.getFile();
	} catch {
		return null;
	}
}

export async function deleteImageBlob(assetId: string): Promise<void> {
	try {
		const directory = await getImagesDirectory();

		await directory.removeEntry(assetId);
	} catch {
		// Already gone.
	}
}

/**
 * `entries()` is part of the interface in every browser but is still missing from
 * TypeScript's DOM types, so the iterator is described here.
 */
type DirectoryEntries = AsyncIterableIterator<[string, FileSystemHandle]>;

function getDirectoryEntries(directory: FileSystemDirectoryHandle): DirectoryEntries {
	return (directory as unknown as { entries(): DirectoryEntries }).entries();
}

export async function listImageIds(): Promise<string[]> {
	try {
		const directory = await getImagesDirectory();
		const assetIds: string[] = [];

		for await (const [name, handle] of getDirectoryEntries(directory)) {
			if (handle.kind === 'file') {
				assetIds.push(name);
			}
		}

		return assetIds;
	} catch {
		return [];
	}
}

/**
 * Stores a bitmap under a fresh key. Returns `null` when the browser has no
 * usable file storage, so the caller can fall back to an inline data URL.
 */
export async function createImageAsset(blob: Blob): Promise<string | null> {
	if (!(await isImageStorageAvailable())) {
		return null;
	}

	const assetId = v4();

	try {
		await writeImageBlob(assetId, blob);

		return assetId;
	} catch {
		return null;
	}
}

/**
 * Bitmap of an inline data URL, for boards saved before the file storage and for
 * the fallback path.
 */
export async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
	const response = await fetch(dataUrl);

	return response.blob();
}
