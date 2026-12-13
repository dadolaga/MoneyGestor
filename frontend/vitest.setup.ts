import '@testing-library/jest-dom/vitest';

import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

class ResizeObserverMock implements ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
}

globalThis.ResizeObserver = ResizeObserverMock;

// jsdom has no media queries, modal dialogs or Web Animations: tests run as desktop, without motion.
window.matchMedia = (query) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
});
HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true;
};
HTMLDialogElement.prototype.close = function close() {
    this.open = false;
};
Element.prototype.getAnimations = () => [];

afterEach(() => {
    cleanup();
});
