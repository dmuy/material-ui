// jsdom has no Popover API, but does hide `[popover]`, and hidden elements can't get the focus
Object.assign(HTMLElement.prototype, {
    showPopover(this: HTMLElement) { this.style.display = 'block' },
    hidePopover(this: HTMLElement) { this.style.display = '' }
})
