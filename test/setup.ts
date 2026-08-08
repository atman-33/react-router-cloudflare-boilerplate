import { afterEach, vi } from "vitest";

// Keep mock state from leaking between test files.
afterEach(() => {
  vi.restoreAllMocks();
});
