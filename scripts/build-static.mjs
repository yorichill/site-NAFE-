// Précompile le JSX de public/src/ en JavaScript classique dans public/build/.
// Lancé automatiquement par `npm run build` et `npm run dev`.
// Chaque fichier reste un script séparé (même comportement qu'avant avec Babel
// dans le navigateur) : l'ordre de chargement est celui de public/index.html.
import { readdirSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join, dirname, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { transformFileSync } from "@babel/core";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = join(root, "public", "src");
const outDir = join(root, "public", "build");

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

const files = readdirSync(srcDir).filter((f) => f.endsWith(".jsx"));
for (const file of files) {
  const { code } = transformFileSync(join(srcDir, file), {
    babelrc: false,
    configFile: false,
    sourceType: "script",
    presets: [
      // Navigateurs récents, mais const/let deviennent var : plusieurs scripts
      // déclarent les mêmes noms au niveau global (comme le faisait Babel dans le navigateur).
      ["@babel/preset-env", { modules: false, targets: "defaults, not ie 11, not op_mini all", include: ["@babel/plugin-transform-block-scoping"] }],
      ["@babel/preset-react", { runtime: "classic" }],
    ],
    comments: false,
    compact: true,
    minified: true,
  });
  writeFileSync(join(outDir, basename(file, ".jsx") + ".js"), code);
}
console.log(`build-static : ${files.length} fichiers compilés dans public/build/`);
