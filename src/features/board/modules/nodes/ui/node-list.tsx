import * as React from 'react';
import { useAtomValue } from 'jotai';
import { nodesStore, useNodeList } from '../model';
import { Shape } from './shapes';

export const NodeList = React.memo(function NodeList() {
	const nodes = useAtomValue(nodesStore.nodesAtom);

	const { handleClick, handleDragStart, handleDragMove, handleDragEnd, handlePointerUp } =
		useNodeList();

	return (
		<React.Fragment>
			{nodes.map(node => {
				const props: Shape.Props = {
					id: node.id,
					onPointerClick: handleClick,
					onDragStart: handleDragStart,
					onDragMove: handleDragMove,
					onDragEnd: handleDragEnd,
					onPointerUp: handlePointerUp,
				};

				switch (node.type) {
					case 'Text':
						return <Shape.Text key={node.id} {...props} />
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
