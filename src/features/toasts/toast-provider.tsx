import { ToastProvider as BaseToastProvider } from '@/shared/ui/toast';
import { toastManager } from './toast-manager';
import type { ToastManager } from '@/shared/ui/toast';

export function ToastProvider({ children }: { children: React.ReactNode }) {
	return (
		<BaseToastProvider toastManager={toastManager as ToastManager}>{children}</BaseToastProvider>
	);
}
