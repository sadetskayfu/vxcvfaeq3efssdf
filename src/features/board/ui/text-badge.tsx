import * as React from 'react';
import { useAtom } from 'jotai';
import { Group, Rect, Text } from 'react-konva';
import { backgroundStore } from '../modules/background';
import type Konva from 'konva';

export function TextBadge({
	text,
	x,
	y,
	offsetX,
	offsetY,
	dependency = [],
	color = 'green',
	paddingX = 10,
	paddingY = 10
}: {
	text: number | string;
	x: number;
	y: number;
	offsetX?: number | ((textWidth: number, textPadding: number) => number);
	offsetY?: number | ((textHeight: number, textPadding: number) => number);
	dependency?: any[];
	color?: 'green' | 'gray';
	paddingX?: number
	paddingY?: number
}) {
	const [zoom] = useAtom(backgroundStore.zoomAtom);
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
				fill={color === 'green' ? '#05df72' : '#262626'}
			/>
			<Text
				ref={textNodeRef}
				text={text + ''}
				x={paddingX / 2}
				y={paddingY / 2}
				stroke={color === 'green' ? '#262626' : '#05df72'}
				strokeWidth={1}
				fontSize={16}
				fontFamily="mono"
			/>
		</Group>
	);
}
