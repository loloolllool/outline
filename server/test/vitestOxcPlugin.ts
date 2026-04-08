import type { Plugin } from "vite";

/**
 * Vite plugin that uses OXC (via rolldown) to transform TypeScript files
 * with legacy decorator and emitDecoratorMetadata support.
 *
 * Standard Vite strips TypeScript types but doesn't handle decorators
 * or emit metadata, which Sequelize-typescript needs.
 *
 * Uses `removeClassFieldsWithoutInitializer` to match TypeScript's
 * `useDefineForClassFields: false` behavior (implied by experimentalDecorators).
 * This prevents class fields from overwriting Sequelize's getter/setter
 * properties on model instances.
 */
export function oxcDecorators(): Plugin {
  return {
    name: "oxc-decorators",
    enforce: "pre",
    async transform(code, id) {
      if (!/\.[cm]?tsx?$/.test(id) || id.includes("node_modules")) {
        return null;
      }

      const { transformSync } = await import("rolldown/experimental");
      const lang = id.endsWith(".tsx") ? "tsx" : "ts";

      const result = transformSync(id, code, {
        lang,
        sourcemap: true,
        decorator: {
          legacy: true,
          emitDecoratorMetadata: true,
        },
        assumptions: {
          setPublicClassFields: true,
        },
        typescript: {
          removeClassFieldsWithoutInitializer: true,
        },
      });

      return {
        code: result.code,
        map: result.map,
      };
    },
  };
}
