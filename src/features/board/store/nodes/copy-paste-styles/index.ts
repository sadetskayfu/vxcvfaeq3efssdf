import { atom } from 'jotai';
import { atomFamily } from 'jotai-family';
import { isEqual } from 'lodash';
import { NODE_TYPE_VALUES } from '@/features/board/model/nodes';
import { myBoardsStore } from '@/features/my-boards';
import { myLocalStorage } from '@/shared/lib/local-storage';
import { updateNodes } from '../actions';
import { defaultNodeStylesAtom } from '../default-styles';
import { hasSelectedNodeByType } from '../selectors';
import { nodesAtom, nodesByIdAtom, selectedNodeIdsAtom } from '../state';
import type {
	CopiedNodeStyles,
	CopiedNodeStylesKey,
	DefaultNodeStyles,
	MyNode,
} from '@/features/board/model/nodes';

export const DEFAULT_COPIED_NODE_STYLES: CopiedNodeStyles = {
	figure: null,
	drawnLine: null,
	frame: null,
	section: null,
	image: null,
	line: null,
	connectionLine: null,
	text: null,
};

export const copiedNodeStylesAtom = atom<CopiedNodeStyles>(DEFAULT_COPIED_NODE_STYLES);

export const hasCopiedNodeStylesByKey = atomFamily((key: CopiedNodeStylesKey) =>
	atom(get => {
		return Boolean(get(copiedNodeStylesAtom)[key]);
	})
);

export const isPasteStylesEnabled = atom(get => {
	for (const type of NODE_TYPE_VALUES) {
		const hasCopiedStyles = get(hasCopiedNodeStylesByKey(type));
		const hasSelected = get(hasSelectedNodeByType(type));

		if (hasCopiedStyles && hasSelected) {
			return true;
		}
	}

	return false;
});

export const copyStyles = atom(null, (get, set) => {
	const selectedNodeIds = get(selectedNodeIdsAtom);
	const nodesById = get(nodesByIdAtom);

	if (selectedNodeIds.size === 0) {
		return;
	}

	const copiedStyles: Partial<CopiedNodeStyles> = {};

	function setStyle<K extends CopiedNodeStylesKey>(
		target: Partial<CopiedNodeStyles>,
		type: K,
		styles: CopiedNodeStyles[K]
	) {
		target[type] = styles;
	}

	selectedNodeIds.forEach(id => {
		const node = nodesById.get(id);

		if (node) {
			setStyle(copiedStyles, node.type, node.styles);
		}
	});

	set(copiedNodeStylesAtom, prev => ({
		...prev,
		...copiedStyles,
	}));
});

export const pasteStyles = atom(null, (get, set) => {
	const isEnabled = get(isPasteStylesEnabled);

	if (isEnabled) {
		return;
	}

	const nodes = get(nodesAtom);
	const selectedNodeIds = get(selectedNodeIdsAtom);
	const copiedNodeStyles = get(copiedNodeStylesAtom);
	const defaultNodeStyles = get(defaultNodeStylesAtom);

	let hasChanged: boolean = false;

	const updatedNodes = nodes.map(node => {
		if (!selectedNodeIds.has(node.id)) {
			return node;
		}

		const copiedStyles = copiedNodeStyles[node.type];

		if (isEqual(node.styles, copiedStyles)) {
			return node;
		}

		hasChanged = true;

		return { ...node, styles: { ...copiedStyles } } as MyNode;
	});

	if (hasChanged) {
		set(updateNodes, {
			nodes: updatedNodes,
			historyDelay: 0,
		});
	}

	if (
		copiedNodeStyles.figure ||
		copiedNodeStyles.frame ||
		copiedNodeStyles.section ||
		copiedNodeStyles.text ||
		copiedNodeStyles.line
	) {
		const newDefaultNodeStyles: DefaultNodeStyles = {
			figure: copiedNodeStyles.figure ?? defaultNodeStyles.figure,
			frame: copiedNodeStyles.frame ?? defaultNodeStyles.frame,
			section: copiedNodeStyles.section ?? defaultNodeStyles.section,
			line: copiedNodeStyles.line ?? defaultNodeStyles.line,
			connectionLine: copiedNodeStyles.connectionLine ?? defaultNodeStyles.connectionLine,
			text: copiedNodeStyles.text ?? defaultNodeStyles.text,
			image: copiedNodeStyles.image ?? defaultNodeStyles.image,
		};

		set(defaultNodeStylesAtom, newDefaultNodeStyles);

		const activeBoardId = get(myBoardsStore.activeBoardIdAtom);

		if (activeBoardId) {
			myLocalStorage.setItem({
				item: newDefaultNodeStyles,
				key: myLocalStorage.getKey([myLocalStorage.keys.DefaultNodeStyles, activeBoardId]),
			});
		}
	}
});
