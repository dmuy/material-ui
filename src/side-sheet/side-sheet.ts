import { Sheet } from '../shared/sheet.js'
import type { SideSheetConfig } from './types.js'

/** A side sheet or navigation drawer; modal, or standard with the `md-side-sheet--standard` class */
export class SideSheet extends Sheet<SideSheetConfig> {
    constructor(element: HTMLElement, config: SideSheetConfig) {
        super(element, config, 'md-side-sheet')
    }

    protected isModal(): boolean {
        return !this.element.classList.contains('md-side-sheet--standard')
    }
}
