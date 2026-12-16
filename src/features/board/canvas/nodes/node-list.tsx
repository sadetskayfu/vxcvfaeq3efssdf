import * as React from 'react';
import { useAtomValue } from 'jotai';
import { nodesStore } from '../../store/nodes';
import { NodeRenderer } from './node-renderer';
import { useNodeClick } from './use-node-click';
import { useNodeDrag } from './use-node-drag';
import type { NodeProps } from './node-props';

export const NodeList = React.memo(function NodeList() {
	const rootNodes = useAtomValue(nodesStore.rootNodesAtom);

	const { handleClick, handleDblClick, handlePointerUp } = useNodeClick();
	const { handleDragStart, handleDragMove, handleDragEnd } = useNodeDrag();

	const nodeProps: Omit<NodeProps, 'id'> = {
		onPointerClick: handleClick,
		onPointerDblClick: handleDblClick,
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
