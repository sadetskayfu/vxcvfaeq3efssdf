import * as React from 'react';
import { useAtomValue } from 'jotai';
import { nodesStore } from '../../store/nodes';
import { NodeRenderer } from './node-renderer';
import { useNodeClick } from './use-node-click';
import type { NodeProps } from './node-props';

export const NodeList = React.memo(function NodeList() {
	const rootNodes = useAtomValue(nodesStore.rootNodesAtom);

	const { handleDblClick, handlePointerDown, handlePointerUp, handleClick } = useNodeClick();

	const nodeProps: Omit<NodeProps, 'id'> = {
		onClick: handleClick,
		onPointerDblClick: handleDblClick,
		onPointerDown: handlePointerDown,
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
