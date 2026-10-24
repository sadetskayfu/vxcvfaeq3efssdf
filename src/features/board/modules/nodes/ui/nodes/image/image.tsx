import * as React from 'react';
import { useAtomValue } from 'jotai';
import { Group, Image as KonvaImage } from 'react-konva';
import { useBoardContext } from '@/features/board/board-context';
import { useLoadedImage } from '@/shared/hooks/use-loaded-image';
import { isImageNode } from '../../../helpers';
import { nodesStore } from '../../../model';
import { useNodeImageSource } from './use-node-image-source';
import type { NodeProps } from '../node-props';

export const Image = React.memo(function Image({ id, ...otherProps }: NodeProps) {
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
			{...otherProps}
		>
			<KonvaImage
				id={`${id}__shape`}
				image={image ?? undefined}
				width={node.width}
				height={node.height}
				opacity={node.opacity}
				// sceneFunc={(context, shape) => {
				// 	// if (!image) {
				// 	// 	return;
				// 	// }

				// 	// //const buildPath = getFigureBuildPath('heart')

				// 	// context.save();
				// 	// buildPath(context, shape);
				// 	// context.clip();

				// 	// context.drawImage(image, 0, 0, shape.width(), shape.height());
				// 	// context.restore();
				// }}
			/>
		</Group>
	);
});
