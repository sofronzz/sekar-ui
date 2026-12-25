import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// Testing Library only auto-registers cleanup when `afterEach` is a global.
// Vitest globals are disabled here, so clean the DOM explicitly after each test.
afterEach(() => {
  cleanup();
});
