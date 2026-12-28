const path = require("node:path");
const esbuild = require("esbuild");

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
