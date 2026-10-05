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
					case 'Text':
						return <Node.Text key={node.id} {...props} />;
					case 'Rectangle':
						return <Node.Rect key={node.id} {...props} />;
					case 'Ellipse':
						return <Node.Ellipse key={node.id} {...props} />;
					case 'DrawnLine':
						return <Node.DrawnLine key={node.id} {...props} />;
					case 'Line':
						return <Node.Line key={node.id} {...props} />;
					case 'Arrow':
						return <Node.Arrow key={node.id} {...props} />;
					case 'Frame':
						const nodes = node.nodes.map(node => {
							const props: Node.Props = {
								id: node.id,
								onPointerClick: handleClick,
								onDragStart: handleDragStart,
								onDragMove: handleDragMove,
								onDragEnd: handleDragEnd,
								onPointerUp: handlePointerUp,
							};

							switch (node.type) {
								case 'Text':
									return <Node.Text key={node.id} {...props} />;
								case 'Rectangle':
									return <Node.Rect key={node.id} {...props} />;
								case 'Ellipse':
									return <Node.Ellipse key={node.id} {...props} />;
								case 'DrawnLine':
									return <Node.DrawnLine key={node.id} {...props} />;
								case 'Line':
									return <Node.Line key={node.id} {...props} />;
								case 'Arrow':
									return <Node.Arrow key={node.id} {...props} />;
							}
						});

						return (
							<React.Fragment key={node.id}>
								<Node.Frame
									{...props}
								/>
								{nodes}
							</React.Fragment>
						);
				}
			})}
		</React.Fragment>
	);
});
