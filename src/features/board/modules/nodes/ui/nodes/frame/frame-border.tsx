import * as React from 'react';
import { useAtomValue } from 'jotai';
import { Rect } from 'react-konva';
import { useBoardContext } from '@/features/board/board-context';
import { isFrameNode } from '../../../helpers';
import { nodesStore } from '../../../model';
import { transformerStore } from '@/features/board/modules/transformer';

export function FrameBorder({ id }: { id: string }) {
    const node = useAtomValue(nodesStore.getNodeById(id));
    const isFrame = isFrameNode(node);
    const forceUpdate = useAtomValue(transformerStore.forceUpdateOnTransform(id));

    const { nodeRefs } = useBoardContext();

    const nodeRef = nodeRefs.current.get(id);
    const scaleX = nodeRef ? nodeRef.scaleX() : 1;
    const scaleY = nodeRef ? nodeRef.scaleY() : 1;

    React.useEffect(() => {}, [forceUpdate]);

    if (!isFrame || node.fillColor !== null) {
        return null;
    }

    const width = node.width * scaleX;
    const height = node.height * scaleY;
    const strokeWidth = Math.min(2, Math.min(width / 2, height / 2));

    return (
        <Rect
            width={node.width * scaleX - strokeWidth}
            height={node.height * scaleY - strokeWidth}
            x={strokeWidth / 2 / scaleX}
            y={strokeWidth / 2 / scaleY}
            scaleX={1 / scaleX}
            scaleY={1 / scaleY}
            stroke="gray"
            strokeWidth={strokeWidth}
            listening={false}
        />
    );
}
