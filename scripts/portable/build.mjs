import { execFileSync, execSync } from "node:child_process";
import { cp, mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";

const HERE = import.meta.dirname;
const PROJECT = path.resolve(HERE, "../..");
const RELEASE = path.join(PROJECT, "release");
const BUNDLE = path.join(RELEASE, "Interlink");
const APP = path.join(BUNDLE, "app");
const ARCHIVE = path.join(RELEASE, "Interlink.zip");

execSync("npm run build", { cwd: PROJECT, stdio: "inherit" });

await rm(RELEASE, { recursive: true, force: true });
await mkdir(APP, { recursive: true });
await cp(path.join(PROJECT, "dist"), path.join(APP, "dist"), { recursive: true });
await cp(path.join(HERE, "server.mjs"), path.join(APP, "server.mjs"));

// cmd теряет метки goto в файлах с переводами строк LF, а git может отдать именно их.
const launcher = await readFile(path.join(HERE, "start.bat"), "utf8");
await writeFile(path.join(BUNDLE, "Запустить.bat"), launcher.replace(/\r?\n/g, "\r\n"));

// Архив собираем через .NET: он сохраняет русское имя файла в UTF-8.
execFileSync(
  "powershell",
  [
    "-NoProfile",
    "-Command",
    "$ErrorActionPreference = 'Stop'; Add-Type -AssemblyName System.IO.Compression.FileSystem; " +
      "[IO.Compression.ZipFile]::CreateFromDirectory($env:BUNDLE, $env:ARCHIVE, 'Fastest', $true, [Text.Encoding]::UTF8)",
  ],
  { stdio: "inherit", env: { ...process.env, BUNDLE, ARCHIVE } },
);
execFileSync("attrib", ["+h", APP]);

const { size } = await stat(ARCHIVE);
console.log(`\nГотово: ${ARCHIVE} (${Math.round(size / 1024 / 1024)} МБ)`);
