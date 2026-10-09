import { useAtomValue, useSetAtom } from 'jotai';
import { createImageAsset, getImageObjectUrl } from '@/features/image-storage';
import { toastManager } from '@/features/toasts';
import { loadImage } from '@/shared/helpers';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { useTranslation } from '@/shared/lib/translation';
import { useWindowSize } from '@/shared/lib/window-size';
import { getStagePointFromClient } from '../../helpers/get-stage-point-from-client';
import { nodeCreationStore } from '../node-creation';
import { panStore } from '../pan';
import { zoomStore } from '../zoom';
import { getClipboardImageBlob } from './get-clipboard-image-blob';
import { readFileAsDataUrl } from './read-file-as-data-url';
import type { Position } from '../../types';

export function usePasteImage() {
	const createImage = useSetAtom(nodeCreationStore.createImage);
	const zoom = useAtomValue(zoomStore.zoomAtom);
	const stagePosition = useAtomValue(panStore.stagePositionAtom);

	const { windowWidth, windowHeight } = useWindowSize();
	const { t } = useTranslation();

	const handlePasteImage = useStableCallback(async (cursorPosition?: Position) => {
		try {
			const blob = await getClipboardImageBlob();

			if (blob) {
				// The bitmap is written to the file system when the browser has one,
				// so it does not spend the localStorage quota and the board JSON stays
				// small. A data URL is the fallback for browsers without it.
				const assetId = await createImageAsset(blob);
				const source = assetId ? await getImageObjectUrl(assetId) : await readFileAsDataUrl(blob);
				const image = await loadImage(source);
				const width = image.naturalWidth;
				const height = image.naturalHeight;
				const center = getStagePointFromClient({
					clientPoint: cursorPosition ? cursorPosition : { x: windowWidth / 2, y: windowHeight / 2 },
					stagePosition,
					zoom,
				});

				createImage({
					x: center.x - width / 2,
					y: center.y - height / 2,
					width,
					height,
					...(assetId ? { assetId } : { src: source }),
				});
			}
		} catch (error) {
			if (error instanceof DOMException && error.name === 'NotAllowedError') {
				toastManager.add({
					type: 'error',
					timeout: 4000,
					title: t('Insertion error'),
					description: t('Make sure you have granted permission to access the clipboard'),
				});
			}
		}
	});

	return handlePasteImage;
}
