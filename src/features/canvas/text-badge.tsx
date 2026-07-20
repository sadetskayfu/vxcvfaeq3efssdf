import * as React from 'react';
import { useAtom } from 'jotai';
import { Group, Rect, Text } from 'react-konva';
import { backgroundStore } from './background';
import type Konva from 'konva';

const TEXT_PADDING = 10;

export function TextBadge({
	text,
	x,
	y,
	offsetX,
	offsetY,
	dependency = [],
	color = 'green',
}: {
	text: number | string;
	x: number;
	y: number;
	offsetX?: number | ((textWidth: number, textPadding: number) => number);
	offsetY?: number | ((textHeight: number, textPadding: number) => number);
	dependency?: any[];
	color?: 'green' | 'gray';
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
			offsetX={typeof offsetX === 'function' ? offsetX(textSize.width, TEXT_PADDING) : offsetX}
			offsetY={typeof offsetY === 'function' ? offsetY(textSize.height, TEXT_PADDING) : offsetY}
			scaleX={1 / zoom}
			scaleY={1 / zoom}
			listening={false}
		>
			<Rect
				width={textSize.width + TEXT_PADDING}
				height={textSize.height + TEXT_PADDING}
				fill={color === 'green' ? 'rgb(131, 234, 85)' : '#262626'}
			/>
			<Text
				ref={textNodeRef}
				text={text + ''}
				x={TEXT_PADDING / 2}
				y={TEXT_PADDING / 2}
				stroke={color === 'green' ? '#262626' : 'rgb(131, 234, 85)'}
				strokeWidth={1}
				fontSize={16}
				fontFamily="mono"
			/>
		</Group>
	);
}
