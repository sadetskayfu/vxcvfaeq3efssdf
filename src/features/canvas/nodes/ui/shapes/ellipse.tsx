import * as React from 'react';
import { useAtomValue } from 'jotai';
import { Group, Ellipse as KonvaEllipse } from 'react-konva';
import { useCanvasContext } from '@/features/canvas/canvas-context';
import { nodeCustomizationStore } from '@/features/canvas/node-customization';
import { nodesStore } from '../../model';
import type Konva from 'konva';

export const Ellipse = React.memo(function Ellipse({
    id,
    ...otherProps
}: {
    id: string;
    onPointerClick: (event: Konva.KonvaPointerEvent) => void;
    onDragStart: (event: Konva.KonvaEventObject<DragEvent>) => void;
    onDragMove: (event: Konva.KonvaEventObject<DragEvent>) => void;
    onDragEnd: (event: Konva.KonvaEventObject<DragEvent>) => void;
}) {
    const [node] = useAtomValue(nodesStore.nodeById(id));

    const isEllipse = node && node.type === 'Ellipse';

    const color = useAtomValue(
        nodeCustomizationStore.getColor({ value: node.color, opacity: node.opacity })
    );
    const borderColor = useAtomValue(
        nodeCustomizationStore.getColor({
            value: isEllipse ? node.borderColor : null,
            opacity: isEllipse ? node.borderOpacity : 1,
        })
    );

    const { setNodeRef } = useCanvasContext();

    if (!isEllipse) {
        return null;
    }

    return (
        <Group
            ref={ref => setNodeRef(id, ref)}
            id={id}
            x={node.x}
            y={node.y}
            rotation={node.rotation}
            skewX={node.skewX}
            skewY={node.skewY}
            draggable={true}
            {...otherProps}
        >
            <KonvaEllipse
                id={`${id}__shape`}
                radiusX={node.radiusX}
                radiusY={node.radiusY}
                fill={color}
            />
            {node.borderColor !== null && (
                <KonvaEllipse
                    id={`${id}__border`}
                    radiusX={node.radiusX - node.borderWidth / 2}
                    radiusY={node.radiusY - node.borderWidth / 2}
                    fill="transparent"
                    stroke={borderColor}
                    strokeWidth={node.borderWidth}
                    listening={false}
                />
            )}
        </Group>
    );
});
