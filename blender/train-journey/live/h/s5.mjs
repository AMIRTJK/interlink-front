// Весь цикл подряд: предметы поверх кадров готового видео. Фоны *.bg.png кладёт loop_look.sh.
export default (S) => { S.t = 0; for (const t of [4, 17, 28.2, 35.5, 53.4, 62, 71, 82]) { S.run(t - S.t); S.shot(`t${t}`); } };
