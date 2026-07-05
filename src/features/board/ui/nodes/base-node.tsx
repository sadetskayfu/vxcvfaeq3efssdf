import * as React from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { cn } from 'tailwind-variants';
import { boardStore } from '../../model/board';
import { nodeManagerStore } from '../../model/node-manager';
import { nodeSelectionStore } from '../../model/node-selection';
import { NodeBorder } from './node-border';
import { NodeBackground } from './node-background';
import { NodeContent } from './node-content';

export function BaseNode(props: BaseNode.Props) {
	const {
		children,
		ref,
		className,
		style,
		id,
		onClick,
		onPointerUp,
		onPointerDown,
		...otherProps
	} = props;

	const node = useAtomValue(nodeManagerStore.nodeById(id));
	const isOnlyOneSelected = useAtomValue(nodeSelectionStore.isOnlyOneSelected(id));
	const isSelectionMode = useAtomValue(boardStore.isSelectionMode);
	const selectNodes = useSetAtom(nodeSelectionStore.selectNodes);

	if (!node) {
		return null;
	}

	return (
		<div
			ref={ref}
			data-id={id}
			className={cn(
				'absolute leading-none',
				{ 'pointer-events-none': !isSelectionMode },
				className
			)}
			style={{
				transform: `translate(${node.position.x}px, ${node.position.y}px) rotate(${node.rotate}deg)`,
				zIndex: isOnlyOneSelected ? 1 : undefined,
				borderRadius: node.customization.border.rounded + 'px',
				willChange: 'transform',
				...style,
			}}
			onPointerDown={event => {
				if (event.button === 0 && isSelectionMode) {
					if (!event.ctrlKey && !event.metaKey && !event.shiftKey) {
						selectNodes([id], 'replace');
					}
				}

				onPointerDown?.(event);
			}}
			onPointerUp={event => {
				if (event.button === 0 && isSelectionMode) {
					if (event.ctrlKey || event.metaKey || event.shiftKey) {
						selectNodes([id], 'toggle');
					}
				}

				onPointerUp?.(event);
			}}
			{...otherProps}
		>
			<NodeBackground nodeId={id}/>
			<NodeBorder nodeId={id}/>
			<NodeContent nodeId={id}>
				{children}
			</NodeContent>
		</div>
	);
}

export namespace BaseNode {
	export type Props = React.ComponentProps<'div'> & {
		id: string;
	};
}
