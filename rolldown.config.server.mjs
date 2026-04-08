import { defineConfig } from "rolldown";
import { builtinModules } from "node:module";

// Match bare specifiers that are not relative/alias paths.
// This keeps node_modules as runtime require() with the original specifier,
// so Node.js resolves CJS/ESM entry points correctly at runtime.
const nodeBuiltins = new Set(
  builtinModules.flatMap((m) => [m, `node:${m}`])
);

function isExternal(source) {
  if (nodeBuiltins.has(source)) {
    return true;
  }
  // Resolved absolute paths: only external if inside node_modules
  if (source.startsWith("/")) {
    return source.includes("/node_modules/");
  }
  // Relative imports and tsconfig aliases are internal
  if (
    source.startsWith(".") ||
    source.startsWith("@server/") ||
    source.startsWith("@shared/") ||
    source.startsWith("~/") ||
    source.startsWith("plugins/")
  ) {
    return false;
  }
  // JSON files
  if (source.endsWith(".json")) {
    return true;
  }
  // Everything else is a node_modules package (bare specifier)
  return true;
}

export default defineConfig({
  input: {
    "server/index": "./server/index.ts",
  },
  platform: "node",
  resolve: {
    tsconfigFilename: "./tsconfig.json",
    alias: {
      // Patched decorate helper that ensures configurable: true on properties.
      // The original TypeScript __decorate can produce non-configurable props,
      // breaking sequelize-strict-attributes.
      "@oxc-project/runtime/helpers/decorate": "./server/utils/oxcDecorate.js",
    },
  },
  output: {
    dir: "./build",
    format: "cjs",
    entryFileNames: "[name].js",
    sourcemap: true,
  },
  external: isExternal,
  transform: {
    // Match TypeScript's `useDefineForClassFields: false` behavior
    // (implied by experimentalDecorators). Without this, OXC uses
    // Object.defineProperty for class fields, which conflicts with
    // sequelize-strict-attributes trying to redefine them.
    assumptions: {
      setPublicClassFields: true,
    },
    decorator: {
      legacy: true,
      emitDecoratorMetadata: true,
    },
    typescript: {
      tsconfig: "./tsconfig.json",
    },
  },
});
