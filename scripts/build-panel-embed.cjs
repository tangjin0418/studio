const path = require("node:path");
const fs = require("node:fs");
const esbuild = require("esbuild");

const panelCssDirectory = path.join(__dirname, "../.next/static/css");
if (!fs.existsSync(panelCssDirectory)) {
  throw new Error(`Missing compiled Panel styles: ${panelCssDirectory}`);
}
const panelStylesheet = fs
  .readdirSync(panelCssDirectory)
  .filter((file) => file.endsWith(".css"))
  .sort()
  .map((file) => fs.readFileSync(path.join(panelCssDirectory, file), "utf8"))
  .join("\n")
  // Tailwind's theme aliases are emitted on :host/:root. Inside a shadow
  // tree the dark palette lives on the `.dark` descendants, so resolve the
  // aliases there as well instead of inheriting empty host-level values.
  .replace(/:host,:root\{/g, ":host,:root,.dark{");

esbuild.build({
  entryPoints: [path.join(__dirname, "../src/panel-outerbase-entry.tsx")],
  outfile: path.join(__dirname, "../public/panel-editor.js"),
  bundle: true,
  minify: true,
  sourcemap: false,
  platform: "browser",
  format: "iife",
  globalName: "TJOuterbasePanelEditor",
  jsx: "automatic",
  target: ["es2020"],
  tsconfig: path.join(__dirname, "../tsconfig.json"),
  define: {
    __PANEL_EDITOR_CSS__: JSON.stringify(panelStylesheet),
    "process.env.NODE_ENV": '"production"',
    "process.env.NEXT_PUBLIC_ANALYTIC_ENABLED": '""',
    "process.env.NEXT_PUBLIC_STUDIO_VERSION": '"0.10.2"',
    "process.env.__NEXT_MANUAL_TRAILING_SLASH": "false",
    "process.env.__NEXT_TRAILING_SLASH": '""',
    "process.env.__NEXT_ROUTER_BASEPATH": '""',
    "process.env.__NEXT_I18N_SUPPORT": "false",
    "process.env.__NEXT_MANUAL_CLIENT_BASE_PATH": "false",
    "process.env.__NEXT_EXPERIMENTAL_AUTH_INTERRUPTS": "false",
    "process.env.__NEXT_LINK_NO_TOUCH_START": "false",
    "process.env.NEXT_RUNTIME": '"browser"',
    "process.env.LOG": '""',
  },
});
