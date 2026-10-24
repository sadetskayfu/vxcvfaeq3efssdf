import { useAtomValue } from 'jotai';
import { jsPDF } from 'jspdf';
import Konva from 'konva';
import { myBoardsStore } from '@/features/my-boards';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { nodeSelectionStore } from '../../../node-selection';
import { nodesStore } from '../../../nodes';
import { panStore } from '../../../pan';
import { zoomStore } from '../../../zoom';
import { exportStore } from '../store';

export function useExportAsPdf(nodesLayerRef: React.RefObject<Konva.Layer | null>) {
	const selectedFrameIds = useAtomValue(nodeSelectionStore.getSelectedFramesIds);
	const nodeRects = useAtomValue(nodesStore.nodeRectsAtom);
	const boardName = useAtomValue(myBoardsStore.getActiveBoardName);
	const stagePosition = useAtomValue(panStore.stagePositionAtom);
	const zoom = useAtomValue(zoomStore.zoomAtom);
	const exportQuality = useAtomValue(exportStore.quality);

	const handleExportAsPdf = useStableCallback(() => {
		const layer = nodesLayerRef.current;

		if (!layer || selectedFrameIds.length === 0) {
			return;
		}

		const frameRect = nodeRects[selectedFrameIds[0]];

		if (!frameRect) {
			return;
		}

		const pdf = new jsPDF({
			orientation: frameRect.height > frameRect.width ? 'portrait' : 'landscape',
			unit: 'px',
			format: [frameRect.width, frameRect.height],
			hotfixes: ['px_scaling'],
		});

		// Add main page
		const dataURL = layer.toDataURL({
			pixelRatio: (1 / zoom) * exportQuality,
			x: frameRect.x * zoom + stagePosition.x,
			y: frameRect.y * zoom + stagePosition.y,
			width: frameRect.width * zoom,
			height: frameRect.height * zoom,
		});

		pdf.addImage(dataURL, 0, 0, frameRect.width, frameRect.height);

		// Add other pages
		if (selectedFrameIds.length > 1) {
			selectedFrameIds.forEach((frameId, index) => {
				if (index === 0) {
					return;
				}

				const frameRect = nodeRects[frameId];

				if (!frameRect) {
					return;
				}

				pdf.addPage(
					[frameRect.width, frameRect.height],
					frameRect.height > frameRect.width ? 'portrait' : 'landscape'
				);

				const dataURL = layer.toDataURL({
					pixelRatio: (1 / zoom) * exportQuality,
					x: frameRect.x * zoom + stagePosition.x,
					y: frameRect.y * zoom + stagePosition.y,
					width: frameRect.width * zoom,
					height: frameRect.height * zoom,
				});

				pdf.addImage(dataURL, 0, 0, frameRect.width, frameRect.height);
			});
		}

		pdf.save(`${boardName}.pdf`);
	});

	return { handleExportAsPdf };
}
