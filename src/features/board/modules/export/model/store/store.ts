import { atom } from "jotai";
import type { ExportFormat, ExportQuality} from "../types";

export const quality = atom<ExportQuality>(1)
export const format = atom<ExportFormat>('png')