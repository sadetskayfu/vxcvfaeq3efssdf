import * as React from 'react';
import { Transformer as KonvaTransformer } from 'react-konva';
import { useTheme } from '@/shared/lib/theme';
import { COLORS } from '@/shared/tokens/colors';
import { useBoardContext } from '../../board-context';
import {
	useTransformer,
	useTransformerClick,
	useTransformerDrag,
	useTransformerTransform,
} from '../../hooks/transformer';
import { setAnchorStyles } from './set-anchor-styles';
import type { Rect } from 'konva/lib/shapes/Rect';
import { useBoardHandlersContext } from '../../board-handlers-context';
import { ROTATION_SNAP_TOLERANCE, ROTATION_SNAPS } from '../../modules/snapping';
import { useShiftKey } from '@/shared/hooks/use-shift-key';


const ANCHOR_SIZE = 15;
const ROTATER_SIZE = 20;

export const Transformer = React.memo(function Transformer() {
	const { transformerRef } = useBoardContext();
	const { snappingController } = useBoardHandlersContext()
	const { theme } = useTheme();

	const { isVisible, enabledAnchors } = useTransformer();
	const { handleClick, handlePointerDown, handlePointerUp } = useTransformerClick();
	const { handleDragStart, handleDragMove, handleDragEnd } = useTransformerDrag();
	const { handleTransformStart, handleTransformMove, handleTransformEnd } =
		useTransformerTransform();

	const strokeColor = theme === 'dark' ? COLORS['accent-500'] : COLORS['accent-700'];
	const fillColor = theme === 'dark' ? COLORS['neutral-800'] : COLORS['white'];

	const isShiftKey = useShiftKey()

	const handleAnchorStyles = React.useCallback((anchor: Rect) => {
		const transformer = transformerRef.current;

		if (transformer) {
			const transformerWidth = transformer.width();
			const transformerHeight = transformer.height();

			setAnchorStyles(anchor, {
				transformerWidth,
				transformerHeight,
				anchorSize: ANCHOR_SIZE,
				rotaterSize: ROTATER_SIZE,
				fillColor,
				strokeColor,
			});
		}
	}, [theme, transformerRef]);

	return (
		<KonvaTransformer
			ref={transformerRef}
			visible={isVisible}
			draggable={true}
			flipEnabled={false}
			shouldOverdrawWholeArea={true}
			rotationSnaps={isShiftKey ? ROTATION_SNAPS : undefined}
			rotationSnapTolerance={ROTATION_SNAP_TOLERANCE}
			borderStrokeWidth={2}
			borderStroke={strokeColor}
			anchorSize={ANCHOR_SIZE}
			anchorStrokeWidth={2}
			anchorCornerRadius={ANCHOR_SIZE}
			anchorStroke={strokeColor}
			anchorFill={fillColor}
			rotateAnchorOffset={30}
			rotateLineVisible={false}
			onDragStart={handleDragStart}
			onDragMove={handleDragMove}
			onDragEnd={handleDragEnd}
			onTransformStart={handleTransformStart}
			onTransform={handleTransformMove}
			onTransformEnd={handleTransformEnd}
			onClick={handleClick}
			onPointerDown={handlePointerDown}
			onPointerUp={handlePointerUp}
			enabledAnchors={enabledAnchors.anchors}
			rotateEnabled={enabledAnchors.rotater}
			anchorStyleFunc={handleAnchorStyles}
			anchorDragBoundFunc={snappingController.transformerProps.anchorDragBoundFunc}
		/>
	);
});
