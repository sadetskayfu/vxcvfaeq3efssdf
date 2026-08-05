import { Toast, useToastManager } from '@/shared/ui/toast';
import type { ToastType } from '@/shared/ui/toast';

export function ToastList() {
	const { toasts } = useToastManager();

	return toasts.map(toast => {
		const type = toast.type as ToastType;

		return <Toast key={toast.id} toast={toast} severity={type === 'loading' ? 'info' : type} />;
	});
}
