import * as React from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import {
	createImageAsset,
	dataUrlToBlob,
	requestPersistentStorage,
} from '@/features/image-storage';
import { omit } from '@/shared/helpers';
import { nodesStore } from '../modules/nodes';
import type { ImageNode, Node } from '../modules/nodes';

function isInlineImageNode(node: Node): node is ImageNode {
	return node.type === 'Image' && Boolean(node.src) && !node.assetId;
}

/**
 * Keeps the picture storage in order: asks the browser to keep the origin's data
 * instead of evicting it, and moves pictures that are still inline data URLs into
 * the origin private file system, so boards saved before it stop spending the
 * localStorage quota.
 *
 * A node is rewritten only after its file is written, so nothing is lost when the
 * migration fails part way — the remaining pictures simply stay inline.
 */
export function useImageAssets() {
	const nodes = useAtomValue(nodesStore.nodesAtom);
	const updateNodes = useSetAtom(nodesStore.updateNodes);

	const isMigratingRef = React.useRef(false);

	React.useEffect(() => {
		void requestPersistentStorage();
	}, []);

	React.useEffect(() => {
		if (isMigratingRef.current) {
			return;
		}

		const inlineNodes = nodes.filter(isInlineImageNode);

		if (inlineNodes.length === 0) {
			return;
		}

		isMigratingRef.current = true;

		void (async () => {
			const replacements = new Map<string, string>();

			for (const node of inlineNodes) {
				const src = node.src;

				if (!src) {
					continue;
				}

				try {
					const assetId = await createImageAsset(await dataUrlToBlob(src));

					if (assetId) {
						replacements.set(node.id, assetId);
					}
				} catch {
					// The pictures that cannot be moved stay inline.
				}
			}

			isMigratingRef.current = false;

			if (replacements.size === 0) {
				return;
			}

			// Not a history step: the board content did not change, only where the
			// bitmaps live.
			updateNodes({
				nodes: current =>
					current.map(node => {
						const assetId = replacements.get(node.id);

						if (!assetId || node.type !== 'Image') {
							return node;
						}

						return { ...omit(node, ['src']), assetId };
					}),
				historyPush: false,
			});
		})();
	}, [nodes, updateNodes]);
}
