import { LINE_CURVE_TENSION } from '../../constants';
import type { MyNode } from '../../model/nodes';

/** Натяжение, с которым рисуется линия: 0 — ломаная, `LINE_CURVE_TENSION` — изогнутая. */
export function getLineTension(node: MyNode): number {
	if (node.type === 'line' || node.type === 'connectionLine') {
		return node.styles.subType === 'curved' ? LINE_CURVE_TENSION : 0;
	}

	return LINE_CURVE_TENSION;
}
