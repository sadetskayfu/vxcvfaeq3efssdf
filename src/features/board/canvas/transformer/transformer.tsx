import * as React from 'react';
import { Transformer as KonvaTransformer } from 'react-konva';
import { useModiferKeys } from '@/shared/lib/modifer-keys';
import { useTheme } from '@/shared/lib/theme';
import { useBoardContext } from '../../board-context';
import { useBoardHandlersContext } from '../../board-handlers-context';
import { isRotationSnapModifer } from '../../board-shortcuts';
import { ROTATION_SNAP_TOLERANCE, ROTATION_SNAPS } from '../../modules/snapping';
import { BOARD_TOKENS } from '../../tokens';
import { setAnchorStyles } from './set-anchor-styles';
import { useTransformer } from './use-transformer';
import { useTransformerClick } from './use-transformer-click';
import { useTransformerDrag } from './use-transformer-drag';
import { useTransformerTransform } from './use-transformer-transform';
import type { Rect } from 'konva/lib/shapes/Rect';
import { MIN_BOX_NODE_SIZE } from '../../constants';
import { useAtomValue } from 'jotai';
import { stageStore } from '../../store/stage';

export const Transformer = React.memo(function Transformer() {
	const zoom = useAtomValue(stageStore.zoomAtom)
	const { transformerRef } = useBoardContext();
	const { snappingController } = useBoardHandlersContext();
	const { theme } = useTheme();

	const { enabledAnchors } = useTransformer();
	const { handleClick, handlePointerUp } = useTransformerClick();
	const { handleDragStart, handleDragMove, handleDragEnd } = useTransformerDrag();
	const { handleTransformStart, handleTransformMove, handleTransformEnd } =
		useTransformerTransform();

	const strokeColor =
		theme === 'dark' ? BOARD_TOKENS.Transformer.Stroke_Dark : BOARD_TOKENS.Transformer.Stroke_Light;
	const fillColor = theme === 'dark' ? BOARD_TOKENS.Grid.Fill_Dark : BOARD_TOKENS.Grid.Fill_Light;

	const { modiferKeys } = useModiferKeys();

	const handleAnchorStyles = React.useCallback(
		(anchor: Rect) => {
			const transformer = transformerRef.current;

			if (transformer) {
				const transformerWidth = transformer.width();
				const transformerHeight = transformer.height();

				setAnchorStyles(anchor, {
					transformerWidth,
					transformerHeight,
					anchorSize: BOARD_TOKENS.Transformer.AnchorSize,
					rotaterSize: BOARD_TOKENS.Transformer.RotaterSize,
					fillColor,
					strokeColor,
				});
			}
		},
		[theme, transformerRef]
	);

	return (
		<KonvaTransformer
			ref={transformerRef}
			draggable={true}
			flipEnabled={true}
			shouldOverdrawWholeArea={true}
			rotationSnaps={isRotationSnapModifer(modiferKeys) ? ROTATION_SNAPS : [0, 90, 180, 270]}
			rotationSnapTolerance={isRotationSnapModifer(modiferKeys) ? ROTATION_SNAP_TOLERANCE : 3}
			borderStrokeWidth={enabledAnchors.anchors.length > 0 ? BOARD_TOKENS.Transformer.StrokeWidth : 0}
			padding={enabledAnchors.anchors.length > 0 ? 0 : Math.max(MIN_BOX_NODE_SIZE / 2 * zoom)}
			borderStroke={strokeColor}
			anchorSize={BOARD_TOKENS.Transformer.AnchorSize}
			anchorStrokeWidth={BOARD_TOKENS.Transformer.StrokeWidth}
			anchorCornerRadius={BOARD_TOKENS.Transformer.AnchorCornerRadius}
			anchorStroke={strokeColor}
			anchorFill={fillColor}
			rotateAnchorOffset={BOARD_TOKENS.Transformer.AnchorOffset}
			rotateLineVisible={false}
			onDragStart={handleDragStart}
			onDragMove={handleDragMove}
			onDragEnd={handleDragEnd}
			onTransformStart={handleTransformStart}
			onTransform={handleTransformMove}
			onTransformEnd={handleTransformEnd}
			onClick={handleClick}
			onPointerUp={handlePointerUp}
			enabledAnchors={enabledAnchors.anchors}
			rotateEnabled={enabledAnchors.rotater}
			anchorStyleFunc={handleAnchorStyles}
			anchorDragBoundFunc={snappingController.transformerProps.anchorDragBoundFunc}
		/>
	);
});
