/* oxlint-disable no-console */
/* oxlint-disable @typescript-oxlint/no-var-requires */
/* oxlint-disable no-undef */
const { exec } = require("child_process");
const { readdirSync } = require("fs");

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

async function build() {
  console.log("Clean previous build…");
  await execAsync("rm -rf ./build/server ./build/shared ./build/plugins ./build/_virtual");

  // Rolldown bundles server + shared + plugins into a single file (~90ms).
  console.log("Compiling…");
  await execAsync("node_modules/.bin/rolldown -c rolldown.config.server.mjs");

  // Copy static files
  console.log("Copying static files…");
  const d = getDirectories("./plugins");
  await Promise.all([
    execAsync(
      "mkdir -p ./build/server/collaboration && cp ./server/collaboration/Procfile ./build/server/collaboration/Procfile"
    ),
    execAsync(
      "cp ./server/static/error.dev.html ./build/server/error.dev.html 2>/dev/null || :"
    ),
    execAsync(
      "cp ./server/static/error.prod.html ./build/server/error.prod.html 2>/dev/null || :"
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
