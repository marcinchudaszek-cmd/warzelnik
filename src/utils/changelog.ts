// Lista nowości pokazywana w okienku „Co nowego” po aktualizacji aplikacji.
// Przy każdym wydaniu dopisz wpis NA POCZĄTKU (wersja = versionName z android/app/build.gradle).
export interface ChangelogEntry {
  version: string;
  items: string[];
}

export const CHANGELOG: ChangelogEntry[] = [
  {
    version: "1.2.0",
    items: [
      "Powiadomienie o nowej wersji — aktualizację pobierzesz prosto z aplikacji",
      "Okienko „Co nowego” po każdej aktualizacji",
    ],
  },
  {
    version: "1.1.0",
    items: [
      "Zakładka DIY Dog — 325 receptur BrewDoga do wczytania jako własne",
    ],
  },
];

const KEY = "warzelnik.lastSeenVersion";

function cmp(a: string, b: string): number {
  const pa = a.split(".").map(Number);
  const pb = b.split(".").map(Number);
  for (let i = 0; i < 3; i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d) return d;
  }
  return 0;
}

function read(): string | null {
  try { return localStorage.getItem(KEY); } catch { return null; }
}

export function markVersionSeen(version: string) {
  try { localStorage.setItem(KEY, version); } catch { /* bez pamięci */ }
}

/** Czy aplikacja była już używana (receptury, warzenia, własne składniki). */
function usedBefore(): boolean {
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i) ?? "";
      if (k !== KEY && k.startsWith("warzelnik.")) return true;
    }
  } catch { /* bez pamięci */ }
  return false;
}

/**
 * Wpisy do pokazania po aktualizacji. Pusta lista = nic nie pokazujemy.
 * Nowa instalacja tylko zapamiętuje wersję. Użytkownik sprzed 1.2.0 nie ma
 * zapisanej wersji — pokazujemy mu dwa ostatnie wydania.
 */
export function pendingChangelog(current: string): ChangelogEntry[] {
  const seen = read();
  if (seen === current) return [];
  if (!seen && !usedBefore()) {
    markVersionSeen(current);
    return [];
  }
  const upToCurrent = CHANGELOG.filter((e) => cmp(e.version, current) <= 0);
  if (!seen) return upToCurrent.slice(0, 2);
  return upToCurrent.filter((e) => cmp(e.version, seen) > 0).slice(0, 4);
}
