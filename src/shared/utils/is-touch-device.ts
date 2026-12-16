import { android, ios } from './platform';

export const isTouchDevice = android || ios;
