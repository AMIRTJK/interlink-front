import fs from "node:fs";
// Кадр покоя поверх салона без предметов: DIR — папка снимков, задаёт run.sh вторым аргументом.
export default (S) => { fs.copyFileSync(new URL("../../out/plate240.png", import.meta.url), process.argv[2] + "/rest.bg.png"); S.t = 4; S.run(0.1); S.shot("rest", 4); };
