import * as React from 'react';
import { getImageObjectUrl } from '@/features/image-storage';
import type { ImageNode } from '../../../model';

/**
 * Loadable source for an image node: the cached object URL of its stored file,
 * or the legacy inline data URL. `null` while the file is being read and when it
 * cannot be found at all.
 */
export function useNodeImageSource(node: ImageNode | null): string | null {
	const assetId = node?.assetId;
	const inlineSource = node?.src ?? null;

	const [source, setSource] = React.useState<string | null>(inlineSource);

	React.useEffect(() => {
		if (!assetId) {
			setSource(inlineSource);

			return;
		}

		let isActive = true;

		setSource(null);

		getImageObjectUrl(assetId)
			.then(objectUrl => {
				if (isActive) {
					setSource(objectUrl);
				}
			})
			.catch(() => {
				// A missing file still falls back to the inline bitmap, so a board
				// whose storage was cleared shows what it can instead of nothing.
				if (isActive) {
					setSource(inlineSource);
				}
			});

		return () => {
			isActive = false;
		};
	}, [assetId, inlineSource]);

	return source;
}
