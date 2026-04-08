/* oxlint-disable no-console */
/* oxlint-disable @typescript-oxlint/no-var-requires */
/* oxlint-disable no-undef */
const { exec } = require("child_process");
const { readdirSync, existsSync } = require("fs");

const getDirectories = (source) =>
  readdirSync(source, { withFileTypes: true })
    .filter((dirent) => dirent.isDirectory())
    .map((dirent) => dirent.name);

/**
 * Executes a shell command and return it as a Promise.
 * @param cmd {string}
 * @return {Promise<string>}
 */
function execAsync(cmd) {
  return new Promise((resolve, reject) => {
    exec(cmd, (error, stdout, stderr) => {
      if (error) {
        reject(error);
      } else {
        resolve(stdout ? stdout : stderr);
      }
    });
  });
}

// SWC flags shared by all compilations
const SWC = "yarn swc --extensions .ts,.tsx -q --ignore '**/*.test.ts,**/__mocks__/**'";

// Babel is only used for Sequelize model files — they need
// babel-plugin-transform-typescript-metadata which correctly resolves
// nullable union types (e.g. `Date | null` → Date) in decorator metadata.
// SWC and OXC both incorrectly emit Object for these.
const BABEL = "yarn babel --extensions .ts,.tsx --quiet";

async function build() {
  // Clean previous build
  console.log("Clean previous build…");

  await Promise.all([
    execAsync("rm -rf ./build/server"),
    execAsync("rm -rf ./build/shared"),
    execAsync("rm -rf ./build/plugins"),
  ]);

  const d = getDirectories("./plugins");

  // Compile server, shared, and plugins in parallel.
  // Use SWC (Rust-based, ~50x faster) for everything, except
  // server/models/ which needs Babel for decorator metadata.
  // SWC and OXC both incorrectly emit Object for nullable union types
  // (e.g. `Date | null`) in decorator metadata, breaking sequelize-typescript.
  console.log("Compiling…");
  await Promise.all([
    // SWC: server (excluding models/)
    execAsync(
      `${SWC} --strip-leading-paths -d ./build/server ./server --ignore '**/*.test.ts,**/__mocks__/**,**/models/**'`
    ),
    // Babel: server/models/ (needs correct decorator metadata)
    execAsync(`${BABEL} -d ./build/server/models ./server/models`),
    // SWC: shared
    execAsync(
      `${SWC} --strip-leading-paths -d ./build/shared ./shared`
    ),
    // Plugins: compile all with SWC (no --strip-leading-paths so paths are preserved)
    execAsync(
      `${SWC} -d ./build ./plugins --ignore '**/*.test.ts,**/__mocks__/**,**/client/**'`
    ),
    // Babel: plugin model directories that need decorator metadata
    ...d.flatMap((plugin) => {
      const hasModel = existsSync(`./plugins/${plugin}/server/model`);
      if (hasModel) {
        return [
          execAsync(
            `${BABEL} -d "./build/plugins/${plugin}/server/model" "./plugins/${plugin}/server/model"`
          ),
        ];
      }
      return [];
    }),
  ]);

  // Copy static files
  console.log("Copying static files…");
  await Promise.all([
    execAsync(
      "cp ./server/collaboration/Procfile ./build/server/collaboration/Procfile"
    ),
    execAsync(
      "cp ./server/static/error.dev.html ./build/server/error.dev.html"
    ),
    execAsync(
      "cp ./server/static/error.prod.html ./build/server/error.prod.html"
    ),
    execAsync("cp package.json ./build"),
    ...d.map(async (plugin) =>
      execAsync(
        `mkdir -p ./build/plugins/${plugin} && cp ./plugins/${plugin}/plugin.json ./build/plugins/${plugin}/plugin.json 2>/dev/null || :`
      )
    ),
  ]);

  console.log("Done!");
}

void build();
