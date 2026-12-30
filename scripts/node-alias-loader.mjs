import { register } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

register(pathToFileURL(fileURLToPath(new URL("./node-alias-hooks.mjs", import.meta.url))));
