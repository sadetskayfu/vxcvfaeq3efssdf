import { Toast as BaseToast } from '@base-ui/react/toast';
import type { ToastManagerAddOptions } from '@base-ui/react/toast';

export type ToastType = 'info' | 'warning' | 'error' | 'success' | 'loading';

export function createToastManager() {
	const baseToastManager = BaseToast.createToastManager();

	function add<Data extends object>(options: ToastManagerAddOptions<Data> & { type: ToastType }) {
		return baseToastManager.add(options);
	}

	return {
		...baseToastManager,
		add,
	};
}
