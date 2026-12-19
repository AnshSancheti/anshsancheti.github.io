/// <reference types="vite/client" />
/// <reference types="vitest/globals" />
/// <reference types="@testing-library/jest-dom/vitest" />

// Tests use the Jest name for Vitest's `vi`; vitest.setup.ts provides it at runtime.
declare const jest: typeof import('vitest')['vi'];
