import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

// Load API/.env into process.env before any other module reads it.
// Resolved from this file's location, so it works from any working directory.
const envPath = fileURLToPath(new URL("../.env", import.meta.url));

if (existsSync(envPath)) {
  process.loadEnvFile(envPath);
}
