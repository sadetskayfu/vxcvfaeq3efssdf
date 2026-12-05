import * as React from 'react';
import { useAtomValue } from 'jotai';
import { useNodeClick } from '../hooks/use-node-click';
import { useNodeDrag } from '../hooks/use-node-drag';
import { nodesStore } from '../store/nodes';
import { NodeRenderer } from './nodes';
import type { NodeProps } from './nodes';

export const NodeList = React.memo(function NodeList() {
	const rootNodes = useAtomValue(nodesStore.rootNodesAtom);

	const { handleClick, handlePointerUp } = useNodeClick();
	const { handleDragStart, handleDragMove, handleDragEnd } = useNodeDrag();

	const nodeProps: Omit<NodeProps, 'id'> = {
		onPointerClick: handleClick,
		onDragStart: handleDragStart,
		onDragMove: handleDragMove,
		onDragEnd: handleDragEnd,
		onPointerUp: handlePointerUp,
	};

	return (
		<React.Fragment>
			{rootNodes.map(node => (
				<NodeRenderer key={node.id} id={node.id} type={node.type} {...nodeProps} />
			))}
		</React.Fragment>
	);
});
