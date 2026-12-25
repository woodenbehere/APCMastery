---
title: The build
summary: Builds index.html from src/: the CSS in order, the script module by module inside each module's own wrapper, minified, with the version filled in.
---
@@ ^
**What it does and how to run it**: the opening comment lists the inputs and the four ways to run it (`--dev`, `--check`, `--out=`). [[build-and-tools]] explains the build as a whole.

@@ "export const ROOT"
The repository folder, the `src` folder and the command-line switches.

@@ "export function numbered(dir, ext) {"
**Numbered files**: every `NNNN-name` file under a folder, sorted by number across sub-folders. Two files with the same number stop the build, because their order would be undefined.

@@ "export const modules = () =>"
**Modules**: reads `tools/modules.json`. [[tools/modules.json]] lists each module's folders and wrappers. `moduleOf` finds a file's module from its folder, and a folder not listed in any module stops the build.

@@ "export function version() {"
The version: the number in `VERSION = "apcmastery-vN"` in sw.js.

@@ "export function script() {"
**The script**: for each run of files from one module, that module's opening wrapper, its files, then its closing wrapper. It stops the build if a module's files are split by another module's, or if modules aren't in `modules.json` order. This is what keeps each module's private scope exactly as in the original files.

@@ "export function sources() {"
Everything the page needs, with `@@VERSION@@` filled in.

@@ "async function esbuild() {"
Finds esbuild wherever it's installed. Without it the build writes unminified output instead of failing.

@@ "export async function minify(js, css) {"
**Minifying**, whitespace and syntax only, names kept. The script is minified as it stands: it is a row of module wrappers with nothing declared at the top level, so it needs no extra wrapping. Wrapping it in one more function would let esbuild fold the app module into it and rename names, which broke the first attempt (see the review list's tooling note). Prettier's spaces after custom-property colons are dropped from the CSS.

@@ "export const page ="
Puts the CSS and script into the template.

@@ "async function main() {"
**Running it**: `--check` compares `index.html` with what would be built (minified or `--dev`) and fails if it differs. CI uses it to catch a hand edit or a forgotten build. Otherwise it writes the page and reports its size and file counts.
