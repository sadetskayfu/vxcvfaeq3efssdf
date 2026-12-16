import * as React from 'react';
import { useAtomValue } from 'jotai';
import { Group, Rect } from 'react-konva';
import { useBoardContext } from '@/features/board/board-context';
import { ROOT_NODE_NAME } from '@/features/board/constants';
import { colorPresetsStore } from '@/features/board/store/color-presets';
import { nodesStore } from '@/features/board/store/nodes';
import { DEFAULT_RECT } from '@/features/board/utils/geometry';
import { ContainerLabel } from '../container-label';
import type { NodeProps } from '../node-props';
import type Konva from 'konva';

export const Section = React.memo(function Section({
    id,
    children,
    ...otherProps
}: NodeProps & { children?: React.ReactNode }) {
    const node = useAtomValue(nodesStore.getNodeById(id));
    const isHidden = useAtomValue(nodesStore.isNodeHidden(id));
    const isLocked = useAtomValue(nodesStore.isNodeLocked(id));

    const isSection = node?.type === 'section'

    const fillColor = useAtomValue(
        colorPresetsStore.getColorCssStringByIndex(isSection ? node.styles.fillColor : null)
    );
    const strokeColor = useAtomValue(
        colorPresetsStore.getColorCssStringByIndex(isSection ? node.styles.strokeColor : null)
    );

    const { setNodeRef } = useBoardContext();

    const backgroundRef = React.useRef<Konva.Rect>(null);
    const borderRef = React.useRef<Konva.Rect>(null);
    const contentContainerRef = React.useRef<Konva.Group>(null);
    const labelRef = React.useRef<Konva.Group>(null);

    if (!isSection || isHidden) {
        return null;
    }

    const strokeWidth = node.styles.strokeWidth

    return (
        <Group
            ref={ref => {
                if (ref) {
                    ref.getClientRect = config =>
                        backgroundRef.current ? backgroundRef.current.getClientRect(config) : DEFAULT_RECT;
                }
                setNodeRef(id, ref);
            }}
            id={id}
            name={`${node.type} ${ROOT_NODE_NAME}`}
            x={node.x}
            y={node.y}
            draggable={true}
            listening={!isHidden && !isLocked}
            onTransform={event => {
                const group = event.target;
                const scaleX = group.scaleX();
                const scaleY = group.scaleY();

                contentContainerRef.current?.setAttrs({
                    scaleX: 1 / scaleX,
                    scaleY: 1 / scaleY,
                    clipWidth: node.width * scaleX,
                    clipHeight: node.height * scaleY,
                });
                labelRef.current?.scale({ x: 1 / scaleX, y: 1 / scaleY });
                borderRef.current?.setAttrs({
                    width: node.width * scaleX - strokeWidth,
                    height: node.height * scaleY - strokeWidth,
                });
            }}
            onTransformEnd={() => {
                contentContainerRef.current?.scale({ x: 1, y: 1 });
                labelRef.current?.scale({ x: 1, y: 1 });
            }}
            {...otherProps}
        >
            <Rect ref={backgroundRef} width={node.width} height={node.height} fill={fillColor} />
            <Group
                ref={contentContainerRef}
                clip={node.styles.clipped ? { x: 0, y: 0, width: node.width, height: node.height } : undefined}
            >
                {node.styles.strokeColor !== null && (
                    <Rect
                        ref={borderRef}
                        x={node.styles.strokeWidth / 2}
                        y={node.styles.strokeWidth / 2}
                        width={node.width - strokeWidth}
                        height={node.height - strokeWidth}
                        strokeWidth={strokeWidth}
                        stroke={strokeColor}
                        listening={false}
                    />
                )}
                {children}
            </Group>
            <ContainerLabel ref={labelRef} nodeId={id} text={node.name} containerWidth={node.width} />
        </Group>
    );
});
