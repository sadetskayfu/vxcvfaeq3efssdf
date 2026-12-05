import * as React from 'react';
import { useAtomValue } from 'jotai';
import { Group, Rect, Text } from 'react-konva';
import type Konva from 'konva';
import { stageStore } from '../../store/stage';

export function TextBadge({
	text,
	x,
	y,
	offsetX,
	offsetY,
	dependency = [],
	paddingX = 15,
	paddingY = 10,
    textColor,
    fillColor,
}: {
	text: number | string;
	x: number;
	y: number;
	offsetX?: number | ((textWidth: number, textPadding: number) => number);
	offsetY?: number | ((textHeight: number, textPadding: number) => number);
	dependency?: any[];
	paddingX?: number;
	paddingY?: number;
    textColor: string
    fillColor: string
}) {
	const zoom = useAtomValue(stageStore.zoomAtom);
	const [textSize, setTextSize] = React.useState<{ width: number; height: number }>({
		height: 0,
		width: 0,
	});

	const textNodeRef = React.useRef<Konva.Text>(null);

	React.useEffect(() => {
		const textNode = textNodeRef.current;

		console.log('effect');

		if (textNode) {
			setTextSize({ width: textNode.width(), height: textNode.height() });
		}
	}, [...dependency]);

	return (
		<Group
			x={x}
			y={y}
			offsetX={typeof offsetX === 'function' ? offsetX(textSize.width, paddingX) : offsetX}
			offsetY={typeof offsetY === 'function' ? offsetY(textSize.height, paddingY) : offsetY}
			scaleX={1 / zoom}
			scaleY={1 / zoom}
			listening={false}
		>
			<Rect
				width={textSize.width + paddingX}
				height={textSize.height + paddingY}
				fill={fillColor}
                cornerRadius={4}
			/>
			<Text
				ref={textNodeRef}
				text={text + ''}
				x={paddingX / 2}
				y={paddingY / 2}
				stroke={textColor}
				strokeWidth={1}
				fontSize={16}
				fontFamily="mono"
			/>
		</Group>
	);
}
