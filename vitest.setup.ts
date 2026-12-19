import { vi } from 'vitest';
import '@testing-library/jest-dom/vitest';

// The tests were written for Jest. Vitest's `vi` has the same API for what they use
// (fn, spyOn, fake timers), so expose it under the Jest name.
(globalThis as typeof globalThis & { jest: typeof vi }).jest = vi;
