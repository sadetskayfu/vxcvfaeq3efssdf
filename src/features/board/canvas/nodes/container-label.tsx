import * as React from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { Group, Text } from 'react-konva';
import { useTheme } from '@/shared/lib/theme';
import { nodesStore } from '../../store/nodes';
import { stageStore } from '../../store/stage';
import { BOARD_TOKENS } from '../../tokens';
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
	const startRenaiming = useSetAtom(nodesStore.startRenamingNode);
	const zoom = useAtomValue(stageStore.zoomAtom);
	const scale = 1 / zoom;

	const textRef = React.useRef<Konva.Text>(null);

	const [isVisible, setIsVisible] = React.useState<boolean>(true);

	const { theme } = useTheme();

	React.useEffect(() => {
		const text = textRef.current;

		if (text && text.width() * scale <= containerWidth && !isRenaiming) {
			setIsVisible(true);
		} else {
			setIsVisible(false);
		}
	}, [text, containerWidth, scale, isRenaiming]);

	return (
		<Group ref={ref} visible={isVisible}>
			<Text
				x={0}
				y={-(BOARD_TOKENS.ContainerLabel.FontSize + BOARD_TOKENS.ContainerLabel.Gap) * scale}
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
				onDblClick={() => {
					startRenaiming(nodeId);
				}}
			/>
		</Group>
	);
}
