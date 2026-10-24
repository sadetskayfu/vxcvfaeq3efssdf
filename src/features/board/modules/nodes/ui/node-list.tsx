import * as React from 'react';
import { useAtomValue } from 'jotai';
import { nodesStore, useNodeList } from '../model';
import { Node } from './nodes';

export const NodeList = React.memo(function NodeList() {
	const nodes = useAtomValue(nodesStore.nodesAtom);

	const { handleClick, handleDragStart, handleDragMove, handleDragEnd, handlePointerUp } =
		useNodeList();

	return (
		<React.Fragment>
			{nodes.map(node => {
				const props: Node.Props = {
					id: node.id,
					onPointerClick: handleClick,
					onDragStart: handleDragStart,
					onDragMove: handleDragMove,
					onDragEnd: handleDragEnd,
					onPointerUp: handlePointerUp,
				};

				switch (node.type) {
					case 'figure':
						return <Node.Figure key={node.id} {...props} />;
					case 'text':
						return <Node.Text key={node.id} {...props} />;
					case 'drawnLine':
						return <Node.DrawnLine key={node.id} {...props} />;
					case 'line':
						return <Node.Line key={node.id} {...props} />;
					case 'frame':
						return <Node.Frame key={node.id} {...props} />;
					case 'image':
						return <Node.Image key={node.id} {...props} />;
				}
			})}
		</React.Fragment>
	);
});
