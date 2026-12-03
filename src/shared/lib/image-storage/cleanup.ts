import { forgetImageObjectUrl } from './image-object-url';
import { deleteImageBlob, listImageIds } from './opfs';

/**
 * Deletes every stored bitmap that no node refers to any more.
 *
 * Pass ids collected from *everything* that can still bring a node back — every
 * board's stored nodes, the undo history, and the nodes on screen. An asset that
 * is still reachable from any of those would otherwise be deleted while the
 * picture can still return, so it is safer to skip the sweep than to guess.
 *
 * Returns the number of removed bitmaps.
 */
export async function removeUnusedImageBlobs(referencedAssetIds: Set<string>): Promise<number> {
	const assetIds = await listImageIds();
	let removedCount = 0;

	for (const assetId of assetIds) {
		if (referencedAssetIds.has(assetId)) {
			continue;
		}

		await deleteImageBlob(assetId);
		forgetImageObjectUrl(assetId);
		removedCount += 1;
	}

	return removedCount;
}
