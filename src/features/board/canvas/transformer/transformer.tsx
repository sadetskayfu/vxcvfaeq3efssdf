import * as React from 'react';
import { Transformer as KonvaTransformer } from 'react-konva';
import { useModiferKeys } from '@/shared/lib/modifer-keys';
import { useTheme } from '@/shared/lib/theme';
import { TOKENS } from '@/shared/tokens';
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

export const Transformer = React.memo(function Transformer() {
	const { transformerRef } = useBoardContext();
	const { snappingController } = useBoardHandlersContext();
	const { theme } = useTheme();

	const { handleClick, handlePointerUp } = useTransformerClick();
	const { handleDragStart, handleDragMove, handleDragEnd } = useTransformerDrag();
	const { handleTransformStart, handleTransformMove, handleTransformEnd } =
		useTransformerTransform();
	const options = useTransformer();

	const strokeColor = theme === 'dark' ? TOKENS.Colors.Accent_500 : TOKENS.Colors.Accent_700;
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
			flipEnabled={options.flipEnabled}
			shouldOverdrawWholeArea={true}
			rotationSnaps={isRotationSnapModifer(modiferKeys) ? ROTATION_SNAPS : [0, 90, 180, 270]}
			rotationSnapTolerance={isRotationSnapModifer(modiferKeys) ? ROTATION_SNAP_TOLERANCE : 3}
			borderStrokeWidth={options.borderEnabled ? TOKENS.StrokeWidth.Base : 0}
			padding={options.padding}
			borderStroke={strokeColor}
			anchorSize={BOARD_TOKENS.Transformer.AnchorSize}
			anchorStrokeWidth={TOKENS.StrokeWidth.Base}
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
			enabledAnchors={options.anchors}
			rotateEnabled={options.rotateEnabled}
			anchorStyleFunc={handleAnchorStyles}
			anchorDragBoundFunc={snappingController.transformerProps.anchorDragBoundFunc}
		/>
	);
});
