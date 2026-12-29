import { Sheet } from '../shared/sheet.js'
import type { BottomSheetConfig } from './types.js'

/** Pixels the pointer moves before a press becomes a drag */
const DRAG_SLOP = 5
/** Part of the sheet's height that a drag has to cover to close it */
const DISMISS_FRACTION = .4
/** Speed of a fling that closes it, in pixels per ms */
const FLING_VELOCITY = .5

/** A modal sheet at the bottom of the screen that can be dragged down */
export class BottomSheet extends Sheet<BottomSheetConfig> {
    private pointer: number | null = null
    private startY = 0
    private dragging = false
    /** Last two moves, for the speed at the end */
    private moves: { y: number, time: number }[] = []

    constructor(element: HTMLElement, config: BottomSheetConfig) {
        super(element, config, 'md-bottom-sheet')

        const panel = this.panel

        panel.addEventListener('pointerdown', this.onDragStart)
        panel.addEventListener('pointermove', this.onDragMove)
        panel.addEventListener('pointerup', this.onDragEnd)
        panel.addEventListener('pointercancel', this.onDragEnd)
        panel.addEventListener('click', this.onPanelClick, true)
    }

    override hide(): void {
        this.panel.style.transform = this.panel.style.transition = ''
        super.hide()
    }

    override destroy(): void {
        const panel = this.panel

        super.destroy()
        panel.style.transform = panel.style.transition = ''
        panel.removeEventListener('pointerdown', this.onDragStart)
        panel.removeEventListener('pointermove', this.onDragMove)
        panel.removeEventListener('pointerup', this.onDragEnd)
        panel.removeEventListener('pointercancel', this.onDragEnd)
        panel.removeEventListener('click', this.onPanelClick, true)
    }

    protected isModal(): boolean {
        return true
    }

    private get panel(): HTMLElement {
        const panel = this.element.querySelector<HTMLElement>('.md-bottom-sheet__panel')

        if (!panel) throw new Error('mdBottomSheet: the sheet has no .md-bottom-sheet__panel.')

        return panel
    }

    /** The content scrolls, and controls outside it work as usual, so a drag starts anywhere else */
    private onDragStart = (e: PointerEvent): void => {
        const target = e.target as Element

        this.dragging = false
        if (!e.isPrimary || e.button !== 0 || target.closest('.md-bottom-sheet__content')) return
        if (!target.closest('.md-bottom-sheet__handle') && target.closest('button, a, input, select, textarea, label, [role="combobox"], [contenteditable]')) return

        this.pointer = e.pointerId
        this.startY = e.clientY
        this.moves = [{ y: e.clientY, time: e.timeStamp }]
    }

    private onDragMove = (e: PointerEvent): void => {
        if (e.pointerId !== this.pointer || !this.isOpen) return

        const panel = this.panel

        if (!this.dragging) {
            if (Math.abs(e.clientY - this.startY) < DRAG_SLOP) return

            this.dragging = true
            this.startY += e.clientY < this.startY ? -DRAG_SLOP : DRAG_SLOP
            panel.setPointerCapture?.(e.pointerId)
            panel.style.transition = 'none'
        }

        this.moves = [this.moves[this.moves.length - 1], { y: e.clientY, time: e.timeStamp }]
        panel.style.transform = `translateY(${Math.max(0, e.clientY - this.startY)}px)`
    }

    private onDragEnd = (e: PointerEvent): void => {
        if (e.pointerId !== this.pointer) return

        this.pointer = null
        if (!this.dragging || !this.isOpen) return

        const panel = this.panel,
            [a, b] = this.moves,
            distance = b.y - this.startY,
            // a pause before the release isn't a fling
            fling = e.timeStamp - b.time < 100 && (b.y - a.y) / Math.max(1, b.time - a.time) > FLING_VELOCITY

        if (e.type === 'pointerup' && distance > 0 && (fling || distance > panel.offsetHeight * DISMISS_FRACTION)) this.hide()
        else panel.style.transform = panel.style.transition = ''
    }

    private onPanelClick = (e: MouseEvent): void => {
        // the click at the end of a drag; one from the keyboard has no `detail`
        if (this.dragging && e.detail) {
            this.dragging = false
            e.preventDefault()
            e.stopPropagation()
        } else if ((e.target as Element).closest('.md-bottom-sheet__handle')) this.hide()
    }
}
