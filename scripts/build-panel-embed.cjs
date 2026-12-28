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
  target: ["es2020"],
  tsconfig: path.join(__dirname, "../tsconfig.json"),
  define: {
    "process.env": JSON.stringify({
      NODE_ENV: "production",
      NEXT_PUBLIC_ANALYTIC_ENABLED: "",
      NEXT_PUBLIC_STUDIO_VERSION: "0.10.2",
    }),
  },
});
