import { MAX_NODE_NAME_LENGTH } from '../../model/nodes';

export function validateNodeName(name: string, commit: boolean = false) {
	if (commit) {
		const trimmedName = name.trim();

		if (trimmedName.length === 0 || trimmedName.length > MAX_NODE_NAME_LENGTH) {
			return false;
		}

		return trimmedName
	} else {
		if (/[^\p{L}\p{N} ]/u.test(name)) {
			return false;
		}

		// Запрет пробела в начале
		if (name.startsWith(' ')) {
			return false;
		}

		// Запрет двух пробелов подряд
		if (name.includes('  ')) {
			return false;
		}

		if (name.length > MAX_NODE_NAME_LENGTH) {
			return false;
		}

		return true;
	}
}
