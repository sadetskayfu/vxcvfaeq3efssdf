import { Popover } from "@/shared/ui/popover";
import { BackgroundPopoverTrigger } from "./background-popover-trigger";
import { BackgroundOpacitySlider } from "./background-opacity-slider";
import { BackgroundColorList } from "./background-color-list";

export function BackgroundPopover() {
    return (
        <Popover.Root>
            <BackgroundPopoverTrigger />
            <Popover.Popup sideOffset={15} className='p-4 flex flex-col gap-y-8'>
                <BackgroundOpacitySlider />
                <BackgroundColorList />
            </Popover.Popup>
        </Popover.Root>
    )
}