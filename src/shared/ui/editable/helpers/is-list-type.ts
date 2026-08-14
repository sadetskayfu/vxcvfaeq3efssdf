import { LIST_TYPES } from '../editable-types';
import type { ElementFormat, ElementType, ListType } from '../editable-types';

export function isListType(format: ElementFormat | ElementType): format is ListType {
	return LIST_TYPES.includes(format as ListType);
}
