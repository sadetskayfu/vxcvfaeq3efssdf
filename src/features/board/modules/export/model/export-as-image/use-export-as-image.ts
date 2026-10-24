import { useAtomValue } from 'jotai';
import { myBoardsStore } from '@/features/my-boards';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { nodeSelectionStore } from '../../../node-selection';
import { getRectsBounds } from '../../../nodes';
import { panStore } from '../../../pan';
import { zoomStore } from '../../../zoom';
import { exportStore } from '../store';
import type Konva from 'konva';

export function useExportAsImage(nodesLayerRef: React.RefObject<Konva.Layer | null>) {
	const selectedNodeRects = useAtomValue(nodeSelectionStore.getSelectedNodeRects);
	const boardName = useAtomValue(myBoardsStore.getActiveBoardName);
	const stagePosition = useAtomValue(panStore.stagePositionAtom);
	const zoom = useAtomValue(zoomStore.zoomAtom);
	const exportQuality = useAtomValue(exportStore.quality);
	const exportFormat = useAtomValue(exportStore.format);

	const handleExportAsImage = useStableCallback(() => {
		const layer = nodesLayerRef.current;

		if (!layer) {
			return;
		}

		const rectsBounds = getRectsBounds(selectedNodeRects);

		const dataURL = layer.toDataURL({
			pixelRatio: rectsBounds ? (1 / zoom) * exportQuality : exportQuality,
			x: rectsBounds ? rectsBounds.x * zoom + stagePosition.x : undefined,
			y: rectsBounds ? rectsBounds.y * zoom + stagePosition.y : undefined,
			width: rectsBounds ? rectsBounds.width * zoom : undefined,
			height: rectsBounds ? rectsBounds.height * zoom : undefined,
			mimeType: `image/${exportFormat}`,
			quality: 0.9,
		});

		const link = document.createElement('a');
		link.download = `${boardName}.${exportFormat}`;
		link.href = dataURL;
		document.body.appendChild(link);
		link.click();
		document.body.removeChild(link);
	});

	return { handleExportAsImage };
}
