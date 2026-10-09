import * as React from 'react';
import { useAtomValue } from 'jotai';
import { Group, Image as KonvaImage } from 'react-konva';
import { useBoardContext } from '@/features/board/board-context';
import { useLoadedImage } from '@/shared/hooks/use-loaded-image';
import { isImageNode } from '../../helpers';
import { nodesStore } from '../../model';
import { useNodeImageSource } from './use-node-image-source';
import type { NodeProps } from './node-props';

export const ImageNode = React.memo(function ImageNode({ id, ...otherProps }: NodeProps) {
	const node = useAtomValue(nodesStore.getNodeById(id));

	const isImage = isImageNode(node);

	const source = useNodeImageSource(isImage ? node : null);
	const image = useLoadedImage(source ?? '');

	const { setNodeRef } = useBoardContext();

	if (!isImage) {
		return null;
	}

	return (
		<Group
			ref={ref => setNodeRef(id, ref)}
			id={id}
			name={node.type}
			x={node.x}
			y={node.y}
			rotation={node.rotation}
			draggable={true}
			clipFunc={ctx => {
				ctx.beginPath();
				ctx.ellipse(
					node.width / 2,
					node.height / 2,
					node.width / 2,
					node.height / 2,
					0,
					0,
					Math.PI * 2
				);
				ctx.closePath();
			}}
			{...otherProps}
		>
			<KonvaImage
				id={`${id}__shape`}
				image={image ?? undefined}
				width={node.width}
				height={node.height}
			/>
		</Group>
	);
});
