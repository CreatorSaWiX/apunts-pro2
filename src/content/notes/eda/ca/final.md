---
title: "Final LAB EDA"
description: "Apunts breus i pràctics per a l'examen d'ordinador d'EDA (2.5 hores): anàlisi dels exàmens reals 2024–2026, plantilles de Grafs i Backtracking, i podes clau."
readTime: "10 min"
order: 99
draft: true
isNew: true
---

## 1. Com és l'examen (Patró 2024–2026)

- **Durada:** 2.5 hores, **2 problemes** a Jutge.
- **Estructura fixa:** sempre cau **1 problema de Grafs (Tema 5)** + **1 problema de Backtracking / Cerca Exhaustiva (Tema 6)**.

| Convocatòria | Problema de Grafs (Tema 5) | Problema de Backtracking (Tema 6) |
| :--- | :--- | :--- |
| **15/01/2024 T1** | `P87462` Pac-man — *BFS en graella marcant caselles prohibides a distància 1 (8 dir.) de fantasmes* | `P98089` Manies interpersonals — *Permutacions ($n \le 12$) fixant el 1r + poda per cost mínim* |
| **15/01/2024 T2** | `P56143` Pagesos i cavaller — *BFS camí mínim (8 dir.) amb reconstrucció via `parent`* | `P83364` Nombres sense prefixos prohibits — *Dígit a dígit podant si `num % div == 0`* |
| **05/06/2024** | `P71496` Retallades — *MST (Kruskal): estalvi = suma total arestes $-$ pes del MST* | `X54052` Completant cadenes d'ADN — *Posició a posició en ordre `'A','C','G','T'`* |
| **13/01/2025 T1** | `X68591` Component connex mínim i màxim — *DFS/BFS comptant mida de cada component* | `P29230` Tots els canvis — *Combinacions en ordre decreixent (lexicogràfic invers)* |
| **13/01/2025 T2** | `P96413` Nombre d'Erdős (2) — *BFS des de `0` (graf bipartit autor–article per evitar $\mathcal{O}(k^2)$)* | `V45017` Balances equilibrades — *Permutacions + elecció esquerra/dreta amb poda `d <= e`* |
| **13/06/2025** | `P25757` Pintant components — *DFS/BFS en graella guardant caselles i lletres del component* | `P57638` Experiment físic (1) — *Backtracking en graella generant `'A'` abans que `'D'`* |
| **09/01/2026 T1** | `S97190` Salts de dos en dos — *BFS per paritat `(v, par)` en $\Theta(n+m)$, resposta `dist[t][0]/2`* | `X92609` Dues monedes de cada (3) — *0/1/2 còpies + poda amb suma sufix restant* |
| **09/01/2026 T2** | `Y16864` Components complets — *1 sol DFS/BFS: clique $\iff \sum \deg = k(k-1)$* | `P46547` Dígits en ordre òptim — *Permutacions amb `(pref*10 + d) % m != 0` + poda* |
| **09/06/2026** | `P82271` Dues festes — *Graf bipartit (2-coloració BFS/DFS) + `unordered_map<string, int>`* | `P39621` Cavalls voraços — *Graella ($nm \le 30$) triant posar/no posar + poda de sufix* |

---

## 2. Bloc Grafs (Tema 5) — Les 5 plantilles d'examen

### A. BFS camí mínim en graf i en graella

Serveix per a distàncies mínimes sense pesos (`P56143`, `P87462`, `P96413`). Cost: $\Theta(n + m)$ o $\Theta(F \cdot C)$.

```cpp
// Graella 4 direccions (per 8 dir.: afegir diagonals)
const int DR[4] = {-1, 1, 0, 0};
const int DC[4] = {0, 0, -1, 1};

vector<vector<int>> dist(F, vector<int>(C, -1));
queue<pair<int, int>> q;
dist[r0][c0] = 0;
q.push({r0, c0});

while (!q.empty()) {
    auto [r, c] = q.front(); q.pop();
    for (int d = 0; d < 4; ++d) {
        int nr = r + DR[d], nc = c + DC[d];
        if (nr >= 0 && nr < F && nc >= 0 && nc < C &&
            tauler[nr][nc] != 'X' && dist[nr][nc] == -1) {
            dist[nr][nc] = dist[r][c] + 1;
            q.push({nr, nc});
        }
    }
}
```

- **Reconstrucció de camí (`P56143`):** guarda `parent[nr][nc] = {r, c}` i remunta des de la meta fins a l'inici.
- **Zombis/fantasmes (`P87462`):** abans del BFS, marca com a `'X'` totes les caselles a distància $\le 1$ (8 direccions) de cada `'F'`. **Comprova també si la posició inicial ja ha quedat bloquejada!**
- **Coautors / grups (`P96413`):** si un article té $k$ autors, connectar tots amb tots costa $\mathcal{O}(k^2)$. Millor crear un node auxiliar per a cada article (graf bipartit autor–article) i dividir la distància BFS entre 2.

### B. BFS amb estats extra (Paritat — `S97190`)

Quan l'enunciat exigeix $\Theta(n + m)$ i un pas equival a **2 arestes**, **no** construeixis el graf quadrat ($\mathcal{O}(n^2)$). Duplica l'estat amb la paritat del nombre d'arestes: `(v, 0)` parell, `(v, 1)` senar.

```cpp
vector<array<int, 2>> dist(n, {-1, -1});
queue<pair<int, int>> q;
dist[s][0] = 0;
q.push({s, 0});

while (!q.empty()) {
    auto [u, p] = q.front(); q.pop();
    int np = 1 - p;
    for (int v : G[u]) {
        if (dist[v][np] == -1) {
            dist[v][np] = dist[u][p] + 1;
            q.push({v, np});
        }
    }
}
// Salt de 2 en 2 de s a t = dist[t][0] / 2 (si dist[t][0] != -1)
```

### C. Components connexos amb DFS/BFS (`X68591`, `P25757`, `Y16864`)

```cpp
vector<bool> vis(n, false);
for (int i = 0; i < n; ++i) {
    if (!vis[i]) {
        int k = 0;
        long long sum_deg = 0;
        queue<int> q;
        vis[i] = true; q.push(i);
        while (!q.empty()) {
            int u = q.front(); q.pop();
            ++k;
            sum_deg += G[u].size();
            for (int v : G[u]) {
                if (!vis[v]) { vis[v] = true; q.push(v); }
            }
        }
        // X68591: actualitzar min_k i max_k amb k
        // Y16864: component complet <=> sum_deg == 1LL * k * (k - 1)
    }
}
```

- **Compte amb el desbordament (`Y16864`):** amb $n \le 10^5$, $k(k-1)$ supera `int`! Fes servir sempre `1LL * k * (k - 1)`.
- **Pintar components (`P25757`):** dins el BFS, guarda `vector<pair<int,int>> cel_les` del component i un `char lletra = 0; bool multiple = false;` per saber si hi ha exactament una única lletra diferent.

### D. Graf Bipartit / 2-coloració (`P82271`)

Un graf és bipartit $\iff$ es pot pintar amb 2 colors (`0` i `1`) sense veïns del mateix color:

```cpp
vector<int> col(n, -1);
bool ok = true;
for (int i = 0; i < n && ok; ++i) {
    if (col[i] != -1) continue;
    queue<int> q;
    col[i] = 0; q.push(i);
    while (!q.empty() && ok) {
        int u = q.front(); q.pop();
        for (int v : G[u]) {
            if (col[v] == -1) { col[v] = 1 - col[u]; q.push(v); }
            else if (col[v] == col[u]) ok = false;
        }
    }
}
```

- Si els vèrtexs venen com a `string`, mapeja'ls a `0..n-1` amb `unordered_map<string, int>` i guarda `vector<string> nom(n)`.

### E. Arbre d'expansió mínim — Kruskal (`P71496`)

Cost: $\mathcal{O}(m \log m)$. Per a `P71496`, guarda `long long suma_total` de totes les arestes llegides i resta el pes del MST. (Kruskal ja ignora bucles `x == y` i arestes paral·leles sense codi extra!).

```cpp
struct DSU {
    vector<int> p;
    DSU(int n) : p(n, -1) {}
    int find(int x) { return p[x] < 0 ? x : p[x] = find(p[x]); }
    bool unite(int a, int b) {
        a = find(a); b = find(b);
        if (a == b) return false;
        if (p[a] > p[b]) swap(a, b);
        p[a] += p[b]; p[b] = a;
        return true;
    }
};
```

---

## 3. Bloc Backtracking (Tema 6) — Patrons i podes

### A. Generació exhaustiva (totes les solucions en ordre)

Per imprimir en ordre lexicogràfic (o invers), **provar les branques en l'ordre exacte que demana la sortida**:

```cpp
// Exemple tipus P83364 (prefixos) / X54052 (ADN) / P57638 (trajectòries)
void bt(int idx, /* estat actual */) {
    if (idx == N) {
        // imprimir solució
        return;
    }
    for (auto opcio : opcions_en_ordre) {
        if (!es_valida(opcio)) continue; // PODA immediata
        aplicar(opcio);
        bt(idx + 1);
        desfer(opcio);
    }
}
```

- **Truc de prefixos divisibles (`P83364`, `P46547`):** en tots dos casos $n \le 9$ (cap dins un `int`/`long long`), però si el nombre de dígits creixés només cal mantenir el residu `rem = (rem * 10 + d) % m` en lloc de reconstruir el nombre sencer. A `P83364` prova dígits de `1..9` al primer pas (o `0..9`, encara que `0` és múltiple de tot $d_i$!) i `0..9` a la resta.
- **Balances (`V45017`):** amb $n \le 8$, a cada pas tries un pes no usat `i` i proves posar-lo a l'esquerra (`esq + w[i]`) o a la dreta (`dre + w[i]`, **només si `dre + w[i] <= esq`**).

### B. Optimització i podes obligatòries

Quan $n \le 15$ o graella $nm \le 30$ i demanen el **màxim** o **mínim** (`P98089`, `X92609`, `P46547`, `P39621`), una poda de cota fa passar de TLE a 0.01s:

1. **Minimització (`P98089`):** manté `millor_cost` (inicialitzat a $\infty$). Si `cost_actual >= millor_cost`, fes `return;` a l'instant.
2. **Maximització amb sufix (`P39621` cavalls, `X92609` monedes):** precalcula `sufix[i]` = màxim que es podria guanyar/sumar des de l'índex `i` fins al final:
   - Per **maximitzar** (`P39621`): `if (actual + sufix[idx] <= millor) return;`
   - Per **assolir suma exacta $x$** (`X92609`): `if (suma > x || suma + sufix[idx] < x) return;`
   - A `X92609` (monedes), ordenar els valors de **gran a petit** ajuda a fer que `suma > x` podi molt abans!
3. **Permutacions amb premi de transició (`P46547`):** en cada pas queden $k$ dígits per posar, i cadascun suma com a molt `max_fila` o `max_global`, així que `if (premi + (n - idx) * max_global <= millor) return;` poda fort.

---

## 4. Checklist anti-errors abans d'enviar a Jutge

- **Múltiples casos:** llegeix sempre amb `while (cin >> ...)` i reinicia **totes** les estructures per a cada cas.
- **Format de sortida:** vigila si cal `----------` (10 guions), línia en blanc entre casos (`P29230`, `P25757`), `"SI"` / `"NO"` sense accent, o ordre lexicogràfic estricte.
- **Límits de memòria i temps en grafs:** si $n \le 10^5$ i $m \le 5n$, usa sempre llistes d'adjacència (`vector<vector<int>>`), mai matrius $n \times n$, i apunta a $\Theta(n + m)$ o $\Theta(m \log n)$.
- **Graella vs Graf:** en graelles (`P87462`, `P56143`, `P25757`, `P57638`, `P39621`), comprova límits `0 <= r < F && 0 <= c < C` **abans** d'accedir a `tauler[r][c]`.
- **`long long`:** qualsevol suma de pesos/monedes/arestes o producte $k(k-1)$ amb $n \le 10^5$ va amb `long long`.
