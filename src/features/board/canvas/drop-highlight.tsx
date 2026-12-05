import { useAtomValue } from 'jotai';
import { Rect } from 'react-konva';
import { dragStore } from '../store/drag';
import { nodesStore } from '../store/nodes';
import { stageStore } from '../store/stage';

export function DropHighlight({ accent = '#0d99ff' }: { accent?: string }) {
	const targetId = useAtomValue(dragStore.dropTargetIdAtom);
	const tree = useAtomValue(nodesStore.nodeTreeAtom);
	const zoom = useAtomValue(stageStore.zoomAtom);
	const box = targetId ? tree.worldBox(targetId) : null;

	if (!box) return null;

	return (
		<Rect
			x={box.x0}
			y={box.y0}
			width={box.x1 - box.x0}
			height={box.y1 - box.y0}
			stroke={accent}
			strokeWidth={1 / zoom}
			listening={false}
			perfectDrawEnabled={false}
		/>
	);
}
