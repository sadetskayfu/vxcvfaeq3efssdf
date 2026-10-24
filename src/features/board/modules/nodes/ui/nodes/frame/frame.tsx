import * as React from 'react';
import { useAtomValue } from 'jotai';
import { Group, Rect } from 'react-konva';
import { useBoardContext } from '@/features/board/board-context';
import { myBoardsStore } from '@/features/my-boards';
import type { NodeProps } from '../node-props';
import { nodesStore } from '../../../model';
import { isFrameNode } from '../../../helpers';
import { FrameBorder } from './frame-border';

export const Frame = React.memo(function Frame({ id, ...otherProps }: NodeProps) {
    const node = useAtomValue(nodesStore.getNodeById(id));

    const isFrame = isFrameNode(node);

    const color = useAtomValue(myBoardsStore.getColorHexByValue(isFrame ? node.fillColor : null));

    const { setNodeRef } = useBoardContext();

    if (!isFrame) {
        return null;
    }

    return (
        <Group
            ref={ref => setNodeRef(id, ref)}
            id={id}
            name={node.type}
            x={node.x}
            y={node.y}
            draggable={true}
            {...otherProps}
        >
            <Rect
                id={`${id}__shape`}
                name={node.type}
                width={node.width}
                height={node.height}
                fill={color}
            />
            {node.fillColor === null && <FrameBorder id={id} />}
        </Group>
    );
});
