---
title: "Final LAB EDA"
description: "Apuntes breves y prácticos para el examen de ordenador de EDA (2.5 horas): análisis de los exámenes reales 2024–2026, plantillas de Grafos y Backtracking, y podas clave."
readTime: "10 min"
order: 99
draft: true
isNew: true
---

## 1. Cómo es el examen (Patrón 2024–2026)

- **Duración:** 2.5 horas, **2 problemas** en Jutge.
- **Estructura fija:** siempre cae **1 problema de Grafos (Tema 5)** + **1 problema de Backtracking / Búsqueda Exhaustiva (Tema 6)**.

| Convocatoria | Problema de Grafos (Tema 5) | Problema de Backtracking (Tema 6) |
| :--- | :--- | :--- |
| **15/01/2024 T1** | `P87462` Pac-man — *BFS en cuadrícula marcando casillas prohibidas a distancia 1 (8 dir.) de fantasmas* | `P98089` Manías interpersonales — *Permutaciones ($n \le 12$) fijando el 1.º + poda por coste mínimo* |
| **15/01/2024 T2** | `P56143` Campesinos y caballero — *BFS camino mínimo (8 dir.) con reconstrucción vía `parent`* | `P83364` Números sin prefijos prohibidos — *Dígito a dígito podando si `num % div == 0`* |
| **05/06/2024** | `P71496` Recortes — *MST (Kruskal): ahorro = suma total aristas $-$ peso del MST* | `X54052` Completando cadenas de ADN — *Posición a posición en orden `'A','C','G','T'`* |
| **13/01/2025 T1** | `X68591` Componente conexo mínimo y máximo — *DFS/BFS contando tamaño de cada componente* | `P29230` Todos los cambios — *Combinaciones en orden decreciente (lexicográfico inverso)* |
| **13/01/2025 T2** | `P96413` Número de Erdős (2) — *BFS desde `0` (grafo bipartito autor–artículo para evitar $\mathcal{O}(k^2)$)* | `V45017` Balanzas equilibradas — *Permutaciones + elección izquierda/derecha con poda `d <= e`* |
| **13/06/2025** | `P25757` Pintando componentes — *DFS/BFS en cuadrícula guardando casillas y letras del componente* | `P57638` Experimento físico (1) — *Backtracking en cuadrícula generando `'A'` antes que `'D'`* |
| **09/01/2026 T1** | `S97190` Saltos de dos en dos — *BFS por paridad `(v, par)` en $\Theta(n+m)$, respuesta `dist[t][0]/2`* | `X92609` Dos monedas de cada (3) — *0/1/2 copias + poda con suma sufijo restante* |
| **09/01/2026 T2** | `Y16864` Componentes completos — *1 solo DFS/BFS: clique $\iff \sum \deg = k(k-1)$* | `P46547` Dígitos en orden óptimo — *Permutaciones con `(pref*10 + d) % m != 0` + poda* |
| **09/06/2026** | `P82271` Dos fiestas — *Grafo bipartito (2-coloración BFS/DFS) + `unordered_map<string, int>`* | `P39621` Caballos voraces — *Cuadrícula ($nm \le 30$) eligiendo poner/no poner + poda de sufijo* |

---

## 2. Bloque Grafos (Tema 5) — Las 5 plantillas de examen

### A. BFS camino mínimo en grafo y en cuadrícula

Sirve para distancias mínimas sin pesos (`P56143`, `P87462`, `P96413`). Coste: $\Theta(n + m)$ o $\Theta(F \cdot C)$.

```cpp
// Cuadrícula 4 direcciones (para 8 dir.: añadir diagonales)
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
            tablero[nr][nc] != 'X' && dist[nr][nc] == -1) {
            dist[nr][nc] = dist[r][c] + 1;
            q.push({nr, nc});
        }
    }
}
```

- **Reconstrucción de camino (`P56143`):** guarda `parent[nr][nc] = {r, c}` y remonta desde la meta hasta el inicio.
- **Zombis/fantasmas (`P87462`):** antes del BFS, marca como `'X'` todas las casillas a distancia $\le 1$ (8 direcciones) de cada `'F'`. **¡Comprueba también si la posición inicial ya ha quedado bloqueada!**
- **Coautores / grupos (`P96413`):** si un artículo tiene $k$ autores, conectar todos con todos cuesta $\mathcal{O}(k^2)$. Es mejor crear un nodo auxiliar para cada artículo (grafo bipartito autor–artículo) y dividir la distancia BFS entre 2.

### B. BFS con estados extra (Paridad — `S97190`)

Cuando el enunciado exige $\Theta(n + m)$ y un paso equivale a **2 aristas**, **no** construyas el grafo cuadrado ($\mathcal{O}(n^2)$). Duplica el estado con la paridad del número de aristas: `(v, 0)` par, `(v, 1)` impar.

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
// Salto de 2 en 2 de s a t = dist[t][0] / 2 (si dist[t][0] != -1)
```

### C. Componentes conexos con DFS/BFS (`X68591`, `P25757`, `Y16864`)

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
        // X68591: actualizar min_k y max_k con k
        // Y16864: componente completo <=> sum_deg == 1LL * k * (k - 1)
    }
}
```

- **Cuidado con el desbordamiento (`Y16864`):** con $n \le 10^5$, $k(k-1)$ supera `int`! Usa siempre `1LL * k * (k - 1)`.
- **Pintar componentes (`P25757`):** dentro del BFS, guarda `vector<pair<int,int>> celdas` del componente y un `char letra = 0; bool multiple = false;` para saber si hay exactamente una única letra distinta.

### D. Grafo Bipartito / 2-coloración (`P82271`)

Un grafo es bipartito $\iff$ se puede pintar con 2 colores (`0` y `1`) sin vecinos del mismo color:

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

- Si los vértices vienen como `string`, mapéalos a `0..n-1` con `unordered_map<string, int>` y guarda `vector<string> nom(n)`.

### E. Árbol de expansión mínimo — Kruskal (`P71496`)

Coste: $\mathcal{O}(m \log m)$. Para `P71496`, guarda `long long suma_total` de todas las aristas leídas y resta el peso del MST. (¡Kruskal ya ignora bucles `x == y` y aristas paralelas sin código extra!).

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

## 3. Bloque Backtracking (Tema 6) — Patrones y podas

### A. Generación exhaustiva (todas las soluciones en orden)

Para imprimir en orden lexicográfico (o inverso), **prueba las ramas en el orden exacto que pide la salida**:

```cpp
// Ejemplo tipo P83364 (prefijos) / X54052 (ADN) / P57638 (trayectorias)
void bt(int idx, /* estado actual */) {
    if (idx == N) {
        // imprimir solución
        return;
    }
    for (auto opcion : opciones_en_orden) {
        if (!es_valida(opcion)) continue; // PODA inmediata
        aplicar(opcion);
        bt(idx + 1);
        deshacer(opcion);
    }
}
```

- **Truco de prefijos divisibles (`P83364`, `P46547`):** en ambos casos $n \le 9$ (cabe en un `int`/`long long`), pero si el número de dígitos creciera solo hace falta mantener el resto `rem = (rem * 10 + d) % m` en lugar de reconstruir el número entero. En `P83364` prueba dígitos de `1..9` en el primer paso (o `0..9`, aunque `0` es múltiplo de todo $d_i$!) y `0..9` en el resto.
- **Balanzas (`V45017`):** con $n \le 8$, en cada paso eliges un peso no usado `i` y pruebas ponerlo a la izquierda (`izq + w[i]`) o a la derecha (`der + w[i]`, **solo si `der + w[i] <= izq`**).

### B. Optimización y podas obligatorias

Cuando $n \le 15$ o cuadrícula $nm \le 30$ y piden el **máximo** o **mínimo** (`P98089`, `X92609`, `P46547`, `P39621`), una poda de cota hace pasar de TLE a 0.01s:

1. **Minimización (`P98089`):** mantén `mejor_coste` (inicializado a $\infty$). Si `coste_actual >= mejor_coste`, haz `return;` al instante.
2. **Maximización con sufijo (`P39621` caballos, `X92609` monedas):** precalcula `sufijo[i]` = máximo que se podría ganar/sumar desde el índice `i` hasta el final:
   - Para **maximizar** (`P39621`): `if (actual + sufijo[idx] <= mejor) return;`
   - Para **alcanzar suma exacta $x$** (`X92609`): `if (suma > x || suma + sufijo[idx] < x) return;`
   - En `X92609` (monedas), ordenar los valores de **mayor a menor** ayuda a que `suma > x` pode mucho antes.
3. **Permutaciones con premio de transición (`P46547`):** en cada paso quedan $k$ dígitos por poner, y cada uno suma como mucho `max_fila` o `max_global`, así que `if (premio + (n - idx) * max_global <= mejor) return;` poda fuerte.

---

## 4. Checklist anti-errores antes de enviar a Jutge

- **Múltiples casos:** lee siempre con `while (cin >> ...)` y reinicia **todas** las estructuras para cada caso.
- **Formato de salida:** vigila si hace falta `----------` (10 guiones), línea en blanco entre casos (`P29230`, `P25757`), `"SI"` / `"NO"` sin tilde, u orden lexicográfico estricto.
- **Límites de memoria y tiempo en grafos:** si $n \le 10^5$ y $m \le 5n$, usa siempre listas de adyacencia (`vector<vector<int>>`), nunca matrices $n \times n$, y apunta a $\Theta(n + m)$ o $\Theta(m \log n)$.
- **Cuadrícula vs Grafo:** en cuadrículas (`P87462`, `P56143`, `P25757`, `P57638`, `P39621`), comprueba límites `0 <= r < F && 0 <= c < C` **antes** de acceder a `tablero[r][c]`.
- **`long long`:** cualquier suma de pesos/monedas/aristas o producto $k(k-1)$ con $n \le 10^5$ va con `long long`.
