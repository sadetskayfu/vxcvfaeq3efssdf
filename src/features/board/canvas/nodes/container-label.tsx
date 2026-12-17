import * as React from 'react';
import { useAtomValue } from 'jotai';
import { Group, Rect, Text } from 'react-konva';
import { useTheme } from '@/shared/lib/theme';
import { CONTAINER_LABEL_NAME } from '../../constants';
import { nodesStore } from '../../store/nodes';
import { stageStore } from '../../store/stage';
import { BOARD_TOKENS } from '../../tokens';
import type { Dimensions } from '../../types';
import type Konva from 'konva';

export function ContainerLabel({
	ref,
	nodeId,
	text,
	containerWidth,
}: {
	ref: React.Ref<Konva.Group>;
	nodeId: string;
	text: string;
	containerWidth: number;
}) {
	const isSelected = useAtomValue(nodesStore.isNodeSelected(nodeId));
	const isRenaiming = useAtomValue(nodesStore.isNodeRenaming(nodeId));
	const zoom = useAtomValue(stageStore.zoomAtom);
	const scale = 1 / zoom;

	const textRef = React.useRef<Konva.Text>(null);

	const [isVisible, setIsVisible] = React.useState<boolean>(true);
	const [textSize, setTextSize] = React.useState<Dimensions>({ width: 0, height: 0 });

	const { theme } = useTheme();

	React.useEffect(() => {
		const text = textRef.current;

		if (text && text.width() * scale <= containerWidth && !isRenaiming) {
			setIsVisible(true);
		} else {
			setIsVisible(false);
		}
	}, [text, containerWidth, scale, isRenaiming]);

	React.useEffect(() => {
		const text = textRef.current;

		if (text) {
			setTextSize({
				height: (BOARD_TOKENS.ContainerLabel.FontSize + BOARD_TOKENS.ContainerLabel.Gap) * scale,
				width: (textRef.current ? textRef.current.width() : 1) * scale,
			});
		}
	}, [text, scale]);

	return (
		<Group ref={ref} visible={isVisible}>
			<Text
				x={0}
				y={-textSize.height}
				ref={textRef}
				text={text}
				fontSize={BOARD_TOKENS.ContainerLabel.FontSize}
				fontFamily={BOARD_TOKENS.ContainerLabel.FontFamily}
				fill={
					isSelected
						? theme === 'dark'
							? BOARD_TOKENS.SelectionOverlay.Stroke_Dark
							: BOARD_TOKENS.SelectionOverlay.Stroke_Light
						: BOARD_TOKENS.ContainerLabel.Color
				}
				scaleX={scale}
				scaleY={scale}
			/>
			<Rect
				name={CONTAINER_LABEL_NAME}
				y={-textSize.height}
				width={Math.max(textSize.width, textSize.height)}
				height={textSize.height}
			/>
		</Group>
	);
}
