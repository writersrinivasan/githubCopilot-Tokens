import { copyFile } from "node:fs/promises";

const names = ["checkout", "pricing", "support", "inventory", "report", "fraud"];
const name = process.argv[2];
if (!names.includes(name)) {
  console.error(`Choose one lab to reset: ${names.join(", ")}`);
  process.exitCode = 1;
} else {
  await copyFile(new URL(`./starters/${name}.mjs`, import.meta.url), new URL(`./${name}.mjs`, import.meta.url));
  console.log(`Reset ${name}.mjs to its starter state.`);
}
