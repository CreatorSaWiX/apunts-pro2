---
title: "EDA LAB Final"
description: "Short, practical notes for the EDA computer exam (2.5 hours): analysis of real 2024–2026 exams, Graph and Backtracking templates, and key pruning techniques."
readTime: "10 min"
order: 99
draft: true
isNew: true
---

## 1. Exam Format (2024–2026 Pattern)

- **Duration:** 2.5 hours, **2 problems** on Jutge.
- **Fixed structure:** always **1 Graph problem (Topic 5)** + **1 Backtracking / Exhaustive Search problem (Topic 6)**.

| Exam Session | Graph Problem (Topic 5) | Backtracking Problem (Topic 6) |
| :--- | :--- | :--- |
| **15/01/2024 T1** | `P87462` Pac-man — *Grid BFS marking forbidden cells at distance 1 (8 dir.) from ghosts* | `P98089` Interpersonal dislikes — *Permutations ($n \le 12$) fixing the 1st + minimum-cost pruning* |
| **15/01/2024 T2** | `P56143` Peasants and knight — *Shortest-path BFS (8 dir.) with reconstruction via `parent`* | `P83364` Numbers without forbidden prefixes — *Digit by digit, pruning if `num % div == 0`* |
| **05/06/2024** | `P71496` Cuts — *MST (Kruskal): savings = total edge sum $-$ MST weight* | `X54052` Completing DNA strands — *Position by position in `'A','C','G','T'` order* |
| **13/01/2025 T1** | `X68591` Minimum and maximum connected component — *DFS/BFS counting the size of each component* | `P29230` All changes — *Combinations in decreasing (reverse lexicographical) order* |
| **13/01/2025 T2** | `P96413` Erdős number (2) — *BFS from `0` (author–paper bipartite graph to avoid $\mathcal{O}(k^2)$)* | `V45017` Balanced scales — *Permutations + left/right choice with pruning `d <= e`* |
| **13/06/2025** | `P25757` Painting components — *Grid DFS/BFS storing cells and letters of the component* | `P57638` Physics experiment (1) — *Grid backtracking generating `'A'` before `'D'`* |
| **09/01/2026 T1** | `S97190` Jumps of two — *Parity BFS `(v, par)` in $\Theta(n+m)$, answer `dist[t][0]/2`* | `X92609` Two coins of each (3) — *0/1/2 copies + pruning with remaining suffix sum* |
| **09/01/2026 T2** | `Y16864` Complete components — *Single DFS/BFS: clique $\iff \sum \deg = k(k-1)$* | `P46547` Digits in optimal order — *Permutations with `(pref*10 + d) % m != 0` + pruning* |
| **09/06/2026** | `P82271` Two parties — *Bipartite graph (2-coloring BFS/DFS) + `unordered_map<string, int>`* | `P39621` Greedy knights — *Grid ($nm \le 30$) choosing place/skip + suffix pruning* |

---

## 2. Graphs Block (Topic 5) — The 5 Exam Templates

### A. Shortest-Path BFS in Graphs and Grids

Used for unweighted minimum distances (`P56143`, `P87462`, `P96413`). Cost: $\Theta(n + m)$ or $\Theta(F \cdot C)$.

```cpp
// 4-direction grid (for 8 dir.: add diagonals)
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
            board[nr][nc] != 'X' && dist[nr][nc] == -1) {
            dist[nr][nc] = dist[r][c] + 1;
            q.push({nr, nc});
        }
    }
}
```

- **Path reconstruction (`P56143`):** store `parent[nr][nc] = {r, c}` and backtrack from the target to the start.
- **Zombies/ghosts (`P87462`):** before BFS, mark as `'X'` all cells at distance $\le 1$ (8 directions) from each `'F'`. **Also check if the starting position itself has been blocked!**
- **Co-authors / groups (`P96413`):** if a paper has $k$ authors, connecting every pair costs $\mathcal{O}(k^2)$. Instead, create an auxiliary node for each paper (author–paper bipartite graph) and divide the BFS distance by 2.

### B. BFS with Extra States (Parity — `S97190`)

When the statement requires $\Theta(n + m)$ and one step equals **2 edges**, **do not** build the squared graph ($\mathcal{O}(n^2)$). Duplicate the state with the parity of the number of edges: `(v, 0)` even, `(v, 1)` odd.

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
// Jumps of 2 from s to t = dist[t][0] / 2 (if dist[t][0] != -1)
```

### C. Connected Components with DFS/BFS (`X68591`, `P25757`, `Y16864`)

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
        // X68591: update min_k and max_k with k
        // Y16864: complete component <=> sum_deg == 1LL * k * (k - 1)
    }
}
```

- **Watch out for overflow (`Y16864`):** with $n \le 10^5$, $k(k-1)$ overflows `int`! Always use `1LL * k * (k - 1)`.
- **Painting components (`P25757`):** inside BFS, store `vector<pair<int,int>> cells` of the component and a `char letter = 0; bool multiple = false;` to check whether there is exactly one distinct letter.

### D. Bipartite Graph / 2-Coloring (`P82271`)

A graph is bipartite $\iff$ it can be colored with 2 colors (`0` and `1`) with no adjacent vertices sharing the same color:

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

- If vertices are given as `string`, map them to `0..n-1` with `unordered_map<string, int>` and store `vector<string> name(n)`.

### E. Minimum Spanning Tree — Kruskal (`P71496`)

Cost: $\mathcal{O}(m \log m)$. For `P71496`, keep `long long total_sum` of all read edges and subtract the MST weight. (Kruskal already ignores self-loops `x == y` and parallel edges with no extra code!).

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

## 3. Backtracking Block (Topic 6) — Patterns and Pruning

### A. Exhaustive Generation (all solutions in order)

To print in lexicographical (or reverse) order, **try the branches in the exact order required by the output**:

```cpp
// Example like P83364 (prefixes) / X54052 (DNA) / P57638 (paths)
void bt(int idx, /* current state */) {
    if (idx == N) {
        // print solution
        return;
    }
    for (auto option : options_in_order) {
        if (!is_valid(option)) continue; // immediate PRUNING
        apply(option);
        bt(idx + 1);
        undo(option);
    }
}
```

- **Divisible prefixes trick (`P83364`, `P46547`):** in both cases $n \le 9$ (fits inside `int`/`long long`), but if the number of digits grew you only need to maintain the remainder `rem = (rem * 10 + d) % m` instead of rebuilding the full number. In `P83364`, try digits `1..9` at the first step (or `0..9`, though `0` is a multiple of every $d_i$!) and `0..9` for the rest.
- **Scales (`V45017`):** with $n \le 8$, at each step pick an unused weight `i` and try placing it on the left (`left + w[i]`) or on the right (`right + w[i]`, **only if `right + w[i] <= left`**).

### B. Optimization and Mandatory Pruning

When $n \le 15$ or grid $nm \le 30$ and they ask for the **maximum** or **minimum** (`P98089`, `X92609`, `P46547`, `P39621`), a bound-based pruning turns TLE into 0.01s:

1. **Minimization (`P98089`):** maintain `best_cost` (initialized to $\infty$). If `current_cost >= best_cost`, `return;` immediately.
2. **Maximization with suffix (`P39621` knights, `X92609` coins):** precompute `suffix[i]` = maximum that could be gained/added from index `i` to the end:
   - To **maximize** (`P39621`): `if (current + suffix[idx] <= best) return;`
   - To **reach exact sum $x$** (`X92609`): `if (sum > x || sum + suffix[idx] < x) return;`
   - In `X92609` (coins), sorting values from **largest to smallest** helps `sum > x` prune much earlier!
3. **Permutations with transition reward (`P46547`):** at each step $k$ digits remain to be placed, and each adds at most `max_row` or `max_global`, so `if (reward + (n - idx) * max_global <= best) return;` prunes strongly.

---

## 4. Anti-Bug Checklist Before Submitting to Jutge

- **Multiple test cases:** always read with `while (cin >> ...)` and reset **all** data structures for each case.
- **Output format:** watch out for `----------` (10 hyphens), blank line between cases (`P29230`, `P25757`), `"SI"` / `"NO"` without accent, or strict lexicographical order.
- **Memory and time limits in graphs:** if $n \le 10^5$ and $m \le 5n$, always use adjacency lists (`vector<vector<int>>`), never $n \times n$ matrices, and aim for $\Theta(n + m)$ or $\Theta(m \log n)$.
- **Grid vs Graph:** on grids (`P87462`, `P56143`, `P25757`, `P57638`, `P39621`), check bounds `0 <= r < F && 0 <= c < C` **before** accessing `board[r][c]`.
- **`long long`:** any sum of weights/coins/edges or product $k(k-1)$ with $n \le 10^5$ should use `long long`.
