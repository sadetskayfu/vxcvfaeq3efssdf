import * as React from 'react';
import { useAtom } from 'jotai';
import { nodesStore, useNodeList } from '../model';
import { Shape } from './shapes';

export const NodeList = React.memo(function NodeList() {
	const [nodes] = useAtom(nodesStore.nodesAtom);

	const { handleClick, handleDragStart, handleDragMove, handleDragEnd } = useNodeList();

	return (
		<React.Fragment>
			{nodes.map(node => {
				const props: Shape.Props = {
					id: node.id,
					onPointerClick: handleClick,
					onDragStart: handleDragStart,
					onDragMove: handleDragMove,
					onDragEnd: handleDragEnd,
				};

				switch (node.type) {
					case 'Rectangle':
						return <Shape.Rect key={node.id} {...props} />;
					case 'Ellipse':
						return <Shape.Ellipse key={node.id} {...props} />;
					case 'DrawnLine':
						return <Shape.DrawnLine key={node.id} {...props} />;
					case 'Line':
						return <Shape.Line key={node.id} {...props} />;
					case 'Arrow':
						return <Shape.Arrow key={node.id} {...props} />;
				}
			})}
		</React.Fragment>
	);
});
