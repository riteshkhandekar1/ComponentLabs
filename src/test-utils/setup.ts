import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(cleanup);

class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}

globalThis.ResizeObserver = ResizeObserverMock;
Element.prototype.getBoundingClientRect = function () {
  return {
    x: 0,
    y: 0,
    width: 900,
    height: 500,
    top: 0,
    right: 900,
    bottom: 500,
    left: 0,
    toJSON: () => ({}),
  };
};
