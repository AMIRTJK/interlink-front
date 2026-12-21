// Резолвер для eslint-plugin-boundaries: понимает алиасы @app/*, @shared/* и т. д.
// из tsconfig.json без отдельного пакета eslint-import-resolver-typescript.
const fs = require("node:fs");
const path = require("node:path");

const SRC = path.resolve(__dirname, "../src");
const ALIASES = ["app", "pages", "widgets", "features", "entities", "shared"];
const CANDIDATES = ["", ".ts", ".tsx", ".js", ".jsx", "/index.ts", "/index.tsx", "/index.js"];

const tryFile = (base) => {
  for (const suffix of CANDIDATES) {
    const full = base + suffix;
    if (fs.existsSync(full) && fs.statSync(full).isFile()) return full;
  }
  return null;
};

exports.interfaceVersion = 2;
exports.resolve = (source, file) => {
  const match = /^@(\w+)\/(.*)$/.exec(source);
  if (match && ALIASES.includes(match[1])) {
    const found = tryFile(path.join(SRC, match[1], match[2]));
    return found ? { found: true, path: found } : { found: false };
  }
  if (source.startsWith(".")) {
    const found = tryFile(path.resolve(path.dirname(file), source));
    return found ? { found: true, path: found } : { found: false };
  }
  return { found: true, path: null };
};
