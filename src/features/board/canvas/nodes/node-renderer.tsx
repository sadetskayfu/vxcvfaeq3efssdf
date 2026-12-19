import * as React from 'react';
import { useAtomValue } from 'jotai';
import { nodesStore } from '../../store/nodes';
import { DrawnLine } from './drawn-line';
import { Figure } from './figures';
import { Frame } from './frame';
import { Line } from './line';
import type { NodeType } from '../../model/nodes';
import type { NodeProps } from './node-props';

export const NodeRenderer = React.memo(function NodeRenderer({
	id,
	type,
	ancestorIds,
	...otherProps
}: NodeProps & { type: NodeType; ancestorIds?: Set<string> }) {
	if (ancestorIds?.has(id)) {
		return null;
	}

	const next = new Set(ancestorIds);

	next.add(id);

	switch (type) {
		case 'frame':
			return (
				<Frame id={id} {...otherProps}>
					<ChildsRenderer id={id} ancestorIds={next} {...otherProps} />
				</Frame>
			);

		case 'figure':
			return <Figure id={id} {...otherProps} />;

		case 'line':
			return <Line id={id} {...otherProps} />;

		case 'drawnLine':
			return <DrawnLine id={id} {...otherProps} />;

		default:
			return null;
	}
});

function ChildsRenderer({
	id,
	ancestorIds,
	...otherProps
}: {
	ancestorIds: Set<string>;
} & NodeProps) {
	const childs = useAtomValue(nodesStore.getNodesByParentId(id));

	return (
		<React.Fragment>
			{childs.map(child => (
				<NodeRenderer
					key={child.id}
					id={child.id}
					type={child.type}
					ancestorIds={ancestorIds}
					{...otherProps}
				/>
			))}
		</React.Fragment>
	);
}
