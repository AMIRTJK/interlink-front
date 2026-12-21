import type { PermModule } from "../../model";

export const samePermList = (a: string[], b: string[]) => {
  if (a.length !== b.length) return false;
  const setA = new Set(a);
  return b.every((item) => setA.has(item));
};

/** Есть ли отличия значений подправ между правками и сохранённым состоянием. */
export const isPermsOverrideDirty = (
  ov: PermModule[] | undefined,
  saved: PermModule[],
): boolean => {
  if (!ov) return false;
  for (let mIdx = 0; mIdx < ov.length; mIdx++) {
    const oMod = ov[mIdx];
    const dMod = saved[mIdx];
    if (!dMod) return true;
    for (let pIdx = 0; pIdx < oMod.perms.length; pIdx++) {
      const oPerm = oMod.perms[pIdx];
      const dPerm = dMod.perms[pIdx];
      if (!dPerm) return true;
      if (oPerm.subperms) {
        for (let spIdx = 0; spIdx < oPerm.subperms.length; spIdx++) {
          const oSp = oPerm.subperms[spIdx];
          const dSp = dPerm.subperms?.[spIdx];
          if (!dSp || oSp.value !== dSp.value) return true;
        }
      }
    }
  }
  return false;
};

export const toggleSubperm = (
  base: PermModule[],
  mIdx: number,
  pIdx: number,
  spIdx: number,
): PermModule[] =>
  base.map((m, mi) =>
    mi !== mIdx
      ? m
      : {
          ...m,
          perms: m.perms.map((p, pi) =>
            pi !== pIdx
              ? p
              : {
                  ...p,
                  subperms: p.subperms
                    ? p.subperms.map((sp, si) =>
                        si !== spIdx ? sp : { ...sp, value: !sp.value },
                      )
                    : p.subperms,
                },
          ),
        },
  );

export const collectSubpermMap = (perms: PermModule[]): Map<string, boolean> => {
  const map = new Map<string, boolean>();
  perms.forEach((m) =>
    m.perms.forEach((p) =>
      p.subperms?.forEach((sp) => {
        if (sp.name) map.set(sp.name, sp.value);
      }),
    ),
  );
  return map;
};

/** Новые списки прямых и запрещённых прав относительно прав роли. */
export const computeNextPermLists = (
  roleBaseMap: Map<string, boolean>,
  currentMap: Map<string, boolean>,
  serverDirect: string[],
  serverDenied: string[],
) => {
  const touched = new Set(roleBaseMap.keys());
  const nextDirect = serverDirect.filter((p) => !touched.has(p));
  const nextDenied = serverDenied.filter((p) => !touched.has(p));

  touched.forEach((permName) => {
    const roleHas = roleBaseMap.get(permName) ?? false;
    const wantsActive = currentMap.get(permName) ?? roleHas;
    if (wantsActive && !roleHas) {
      nextDirect.push(permName);
    } else if (!wantsActive && roleHas) {
      nextDenied.push(permName);
    }
  });
  return { nextDirect, nextDenied };
};
