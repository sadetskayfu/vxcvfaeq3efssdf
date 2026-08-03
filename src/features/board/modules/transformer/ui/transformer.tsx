import * as React from 'react';
import { Transformer as KonvaTransformer } from 'react-konva';
import { useBoardContext } from '@/features/board/board-context';
import { useTransformer } from '../model';

const CORNER_ANCHORS = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];

export const Transformer = React.memo(() => {
	const {
		isVisible,
		isCenterAnchorsDisabled,
		applyPointSnap,
		handleClick,
		handlePointerDown,
		handlePointerUp,
		handleDragStart,
		handleDragMove,
		handleDragEnd,
		handleTransformStart,
		handleTransformMove,
		handleTransformEnd,
	} = useTransformer();

	const { transformerRef } = useBoardContext();

	return (
		<KonvaTransformer
			ref={transformerRef}
			visible={isVisible}
			borderStroke="white"
			borderStrokeWidth={2}
			anchorFill="#262626"
			anchorStroke="white"
			anchorCornerRadius={0}
			rotateLineVisible={false}
			rotateAnchorOffset={25}
			anchorSize={12}
			anchorStrokeWidth={2}
			draggable={true}
			shouldOverdrawWholeArea={true}
			enabledAnchors={isCenterAnchorsDisabled ? CORNER_ANCHORS : undefined}
			flipEnabled={false}
			keepRatio={isCenterAnchorsDisabled ? true : false}
			rotationSnaps={[0, 90, 180, 270]}
			rotationSnapTolerance={5}
			onDragStart={handleDragStart}
			onDragMove={handleDragMove}
			onDragEnd={handleDragEnd}
			onTransformStart={handleTransformStart}
			onTransform={handleTransformMove}
			onTransformEnd={handleTransformEnd}
			onPointerDown={handlePointerDown}
			onPointerClick={handleClick}
			onPointerUp={handlePointerUp}
			anchorDragBoundFunc={(_, pos) => {
				if (transformerRef.current?.getActiveAnchor() === 'rotater') {
					return pos;
				}

				return applyPointSnap(pos);
			}}
			anchorStyleFunc={anchor => {
				const transform = transformerRef.current;

				if (!transform) {
					return;
				}

				const boxWidth = transform.width();
				const boxHeight = transform.height();

				if (
					anchor.hasName('middle-right') ||
					anchor.hasName('middle-left') ||
					anchor.hasName('top-center') ||
					anchor.hasName('bottom-center')
				) {
					anchor.fill('transparent');
					anchor.stroke('transparent');
				}

				if (anchor.hasName('middle-right')) {
					anchor.height(boxHeight);
					anchor.position({ y: 12, x: boxWidth });
				}
				if (anchor.hasName('middle-left')) {
					anchor.height(boxHeight);
					anchor.position({ y: 12, x: 0 });
				}
				if (anchor.hasName('top-center')) {
					anchor.width(boxWidth);
					anchor.position({ y: 0, x: 12 });
				}
				if (anchor.hasName('bottom-center')) {
					anchor.width(boxWidth);
					anchor.position({ y: boxHeight, x: 12 });
				}

				if (anchor.hasName('rotater')) {
					anchor.cornerRadius(15);
					anchor.size({ height: 15, width: 15 });
				}
			}}
		/>
	);
});
