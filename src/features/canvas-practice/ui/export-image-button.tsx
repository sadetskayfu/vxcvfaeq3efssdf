import { useAtom } from 'jotai';
import { templateStore } from '@/features/templates';
import { Button } from '@/shared/ui/button';
import { useCanvasContext } from '../canvas-context';

function downloadURI(url: string, name: string) {
	var link = document.createElement('a');
	link.download = name;
	link.href = url;
	document.body.appendChild(link);
	link.click();
	document.body.removeChild(link);
}

export function ExportImageButton() {
	const { stageRef } = useCanvasContext();
	const [templateName] = useAtom(templateStore.activeTemplateName);

	return (
		<Button
			onClick={() => {
				const stage = stageRef.current;

				if (stage) {
					const url = stage.toDataURL({
                        pixelRatio: 4
                    });
					downloadURI(url, templateName);
				}
			}}
		>
			Export image
		</Button>
	);
}
