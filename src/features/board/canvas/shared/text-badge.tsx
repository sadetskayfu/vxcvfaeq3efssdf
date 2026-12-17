import * as React from 'react';
import { useAtomValue } from 'jotai';
import { Group, Rect, Text } from 'react-konva';
import { TOKENS } from '@/shared/tokens';
import { stageStore } from '../../store/stage';
import type Konva from 'konva';

export function TextBadge({
	text,
	x,
	y,
	offsetX,
	offsetY,
	dependency = [],
	paddingX = 15,
	paddingY = 10,
}: {
	text: number | string;
	x: number | ((zoom: number) => number);
	y: number | ((zoom: number) => number);
	offsetX?: number | ((textWidth: number, textPadding: number) => number);
	offsetY?: number | ((textHeight: number, textPadding: number) => number);
	dependency?: any[];
	paddingX?: number;
	paddingY?: number;
}) {
	const zoom = useAtomValue(stageStore.zoomAtom);
	const [textSize, setTextSize] = React.useState<{ width: number; height: number }>({
		height: 0,
		width: 0,
	});

	const textNodeRef = React.useRef<Konva.Text>(null);

	React.useEffect(() => {
		const textNode = textNodeRef.current;

		if (textNode) {
			setTextSize({ width: textNode.width(), height: textNode.height() });
		}
	}, [...dependency]);

	return (
		<Group
			x={typeof x === 'function' ? x(zoom) : x}
			y={typeof y === 'function' ? y(zoom) : y}
			offsetX={typeof offsetX === 'function' ? offsetX(textSize.width, paddingX) : offsetX}
			offsetY={typeof offsetY === 'function' ? offsetY(textSize.height, paddingY) : offsetY}
			scaleX={1 / zoom}
			scaleY={1 / zoom}
			listening={false}
		>
			<Rect
				width={textSize.width + paddingX}
				height={textSize.height + paddingY}
				fill={TOKENS.Colors.Accent_500}
				cornerRadius={TOKENS.CornerRadius.Sm}
			/>
			<Text
				ref={textNodeRef}
				text={text + ''}
				x={paddingX / 2}
				y={paddingY / 2}
				fill={TOKENS.Colors.Neutral_950}
				fontSize={TOKENS.FontSize.Base}
				fontFamily={TOKENS.FontFamily.Base}
				fontStyle={TOKENS.FontWeight.Regular}
			/>
		</Group>
	);
}
