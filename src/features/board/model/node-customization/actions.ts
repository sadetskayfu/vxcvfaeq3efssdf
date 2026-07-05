import { atom } from 'jotai';
import { templateStore } from '@/features/templates';
import { nodeManagerStore } from '../node-manager';
import { nodeSelectionStore } from '../node-selection';
import { lastOperationNodeIds } from './state';
import { NODE_BACKGROUND_ID, NODE_BORDER_ID } from './types';
import type { Background, Border } from './types';

export const setBackground = atom(
	null,
	(get, set, background: Partial<Background>, commit: boolean = false, nodeIds?: Set<string>) => {
		const nodes = get(nodeManagerStore.nodesAtom);
		const domNodes = get(nodeManagerStore.domNodesAtom);
		const selectedNodeIds = get(nodeSelectionStore.selectedNodeIdsAtom);
		const ids = nodeIds ?? selectedNodeIds;
		const templateColors = get(templateStore.templateColors)

		if (ids.size === 0) {
			return;
		}

		if (commit) {
			let hasChanged: boolean = false;

			const updatedNodes = nodes.map(node => {
				if (selectedNodeIds.has(node.id)) {
					if (
						(background.opacity && background.opacity !== node.customization.background.opacity) ||
						(background.color !== undefined &&
							background.color !== node.customization.background.color)
					) {
						hasChanged = true;

						return {
							...node,
							customization: {
								...node.customization,
								background: {
									...node.customization.background,
									...background,
								},
							},
						};
					}
					return node;
				} else {
					return node;
				}
			});

			if (hasChanged) {
				set(nodeManagerStore.updateNodes, updatedNodes);
			}
		} else {
			Object.keys(domNodes).forEach(nodeId => {
				if (selectedNodeIds.has(nodeId)) {
					const node = domNodes[nodeId];
					const backgroundNode = node.querySelector(
						`[data-id="${NODE_BACKGROUND_ID}"]`
					) as HTMLElement | null;

					if (backgroundNode) {
						if (background.opacity) {
							backgroundNode.style.opacity = background.opacity + '%';
						}
						if (background.color !== undefined) {
							backgroundNode.style.backgroundColor = background.color === null ? '' : templateColors[background.color].hex
						}
					}
				}
			});
		}
	}
);

export const setBorder = atom(
	null,
	(get, set, border: Partial<Border>, commit: boolean = false) => {
		const nodes = get(nodeManagerStore.nodesAtom);
		const domNodes = get(nodeManagerStore.domNodesAtom);
		const selectedNodeIds = get(nodeSelectionStore.selectedNodeIdsAtom);
		const lastSelectedNodeIds = get(lastOperationNodeIds);
		const templateColors = get(templateStore.templateColors)

		if (selectedNodeIds.size === 0 && !commit) {
			return;
		}

		if (commit) {
			const ids = lastSelectedNodeIds.size > 0 ? lastSelectedNodeIds : selectedNodeIds

			if (ids.size === 0) {
				return;
			}

			let hasChanged: boolean = false;

			const updatedNodes = nodes.map(node => {
				if (ids.has(node.id)) {
					if (
						(border.opacity && border.opacity !== node.customization.border.opacity) ||
						(border.rounded !== undefined &&
							border.rounded !== node.customization.border.rounded) ||
						(border.thickness && border.thickness !== node.customization.border.thickness) ||
						(border.style && border.style !== node.customization.border.style) ||
						(border.color !== undefined && border.color !== node.customization.border.color)
					) {
						hasChanged = true;

						return {
							...node,
							customization: {
								...node.customization,
								border: {
									...node.customization.border,
									...border,
								},
							},
						};
					}
					return node;
				} else {
					return node;
				}
			});

			set(lastOperationNodeIds, new Set([]));

			if (hasChanged) {
				set(nodeManagerStore.updateNodes, updatedNodes);
			}
		} else {
			set(lastOperationNodeIds, selectedNodeIds);

			Object.keys(domNodes).forEach(nodeId => {
				if (selectedNodeIds.has(nodeId)) {
					const node = domNodes[nodeId];
					const borderNode = node.querySelector(
						`[data-id="${NODE_BORDER_ID}"]`
					) as HTMLElement | null;

					if (borderNode) {
						if (border.opacity) {
							borderNode.style.opacity = border.opacity + '%';
						}
						if (border.color !== undefined) {
							borderNode.style.borderColor = border.color === null ? '' : templateColors[border.color].hex
						}
						if (border.rounded !== undefined) {
							node.style.borderRadius = border.rounded + 'px';
						}
						if (border.thickness) {
							borderNode.style.borderWidth = border.thickness + 'px';
						}
						if (border.style) {
							borderNode.style.borderStyle = border.style;
						}
					}
				}
			});
		}
	}
);
