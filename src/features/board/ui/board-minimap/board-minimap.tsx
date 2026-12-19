import * as React from 'react';
import { useAtomValue, useStore } from 'jotai';
import { useTheme } from '@/shared/lib/theme';
import { useTranslation } from '@/shared/lib/translation';
import { TOKENS } from '@/shared/tokens';
import { useBoardContext } from '../../board-context';
import { Minimap } from '../../modules/minimap';
import { boardStore } from '../../store/board';
import { nodesStore } from '../../store/nodes';
import { selectionStore } from '../../store/selection';
import { stageStore } from '../../store/stage';
import { FloatingPanel } from '../floating-panel';
import { encodeMinimapNodes } from './encode-minimap-nodes';
import type { MinimapController } from '../../modules/minimap';

const MINIMAP_COLORS = {
	// как выделение в остальном интерфейсе: в светлой теме тёмный accent, в тёмной — яркий
	light: {
		element: TOKENS.Colors.Neutral_300,
		viewport: TOKENS.Colors.Accent_700_10,
		viewportStroke: TOKENS.Colors.Accent_700,
		highlight: TOKENS.Colors.Accent_700,
	},
	dark: {
		element: TOKENS.Colors.Neutral_600,
		viewport: TOKENS.Colors.Accent_500_10,
		viewportStroke: TOKENS.Colors.Accent_500,
		highlight: TOKENS.Colors.Accent_500,
	},
} as const;

/** Мини-карта доски в плавающей панели. Включается настройкой `showMap`. */
export const BoardMinimap = React.memo(function BoardMinimap() {
	const store = useStore();
	const { showMap } = useAtomValue(boardStore.boardSettingsAtom);

	const { t } = useTranslation();
	const { theme } = useTheme();
	const { zoomIn, zoomOut, stopStageDragAnimate } = useBoardContext();

	const subscribe = React.useCallback(
		(controller: MinimapController) => {
			const unsubscribeNodes = store.sub(nodesStore.nodeTreeAtom, () => {
				controller.markElementsDirty();
				// подсвеченные узлы могли сдвинуться
				controller.markHighlightDirty();
			});
			const unsubscribeSelected = store.sub(nodesStore.selectedNodeIdsAtom, () =>
				controller.markHighlightDirty()
			);
			const unsubscribeCandidates = store.sub(selectionStore.candidateNodeIdsAtom, () =>
				controller.markHighlightDirty()
			);
			const unsubscribeViewport = store.sub(stageStore.visibleStageBoundsAtom, () =>
				controller.syncViewport()
			);

			return () => {
				unsubscribeNodes();
				unsubscribeSelected();
				unsubscribeCandidates();
				unsubscribeViewport();
			};
		},
		[store]
	);

	if (!showMap) {
		// пустой слот держит раскладку колонки (тулбар остаётся посередине)
		return <div aria-hidden="true" />;
	}

	const colors = MINIMAP_COLORS[theme];

	return (
		<FloatingPanel className="flex">
			<Minimap
				aria-label={t('Map')}
				className="h-35 w-50 cursor-pointer rounded-sm data-dragging:cursor-grabbing"
				style={
					{
						'--minimap-element-color': colors.element,
						'--minimap-viewport-color': colors.viewport,
						'--minimap-viewport-stroke-color': colors.viewportStroke,
						'--minimap-highlight-color': colors.highlight,
					} as React.CSSProperties
				}
				configKey={theme}
				subscribe={subscribe}
				encodeElements={() => encodeMinimapNodes(store.get(nodesStore.nodeTreeAtom))}
				encodeHighlight={() => {
					const tree = store.get(nodesStore.nodeTreeAtom);
					const highlightedIds = new Set([
						...store.get(nodesStore.selectedNodeIdsAtom),
						...store.get(selectionStore.candidateNodeIdsAtom),
					]);

					if (highlightedIds.size === 0) {
						return new Float32Array(0);
					}

					// содержимое выделенного фрейма или секции подсвечивается вместе с ним
					return encodeMinimapNodes(tree, id => tree.isAncestorOfAny(id, highlightedIds));
				}}
				getViewport={() => store.get(stageStore.visibleStageBoundsAtom)}
				setViewportPosition={(x, y) => {
					const zoom = store.get(stageStore.zoomAtom);

					store.set(stageStore.updatePosition, { x: -x * zoom, y: -y * zoom });
				}}
				onDragStart={stopStageDragAnimate}
				onWheel={event => (event.deltaY < 0 ? zoomIn() : zoomOut())}
			/>
		</FloatingPanel>
	);
});
