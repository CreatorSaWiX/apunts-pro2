---
title: "Tema 7: Complejidad"
description: "Problemas decisionales y tamaño de entrada, clases P, NP y EXP, reducciones polinómicas, teoría de la NP-completitud (Cook-Levin) y problemas NP-completos clásicos."
readTime: "20 min"
order: 8
draft: false
isNew: true
---

Hasta ahora, en el **análisis de algoritmos** (Tema 1) nos preguntábamos cuántos recursos necesita un *algoritmo concreto* para resolver un problema. La **teoría de la complejidad** da un giro de perspectiva: ya no mira un algoritmo aislado, sino **todos los algoritmos posibles** que resuelven un mismo **problema**.

El objetivo de este tema es clasificar los problemas según su dificultad intrínseca y entender cómo podemos justificar que un problema probablemente no admite ninguna solución eficiente.

---

## 7.1. Problemas decisionales y tamaño de la entrada

Para poder comparar problemas con rigor matemático, primero simplificamos el escenario: trabajaremos solo con **problemas decisionales**, es decir, preguntas cuya respuesta es únicamente **SÍ (`1`)** o **NO (`0`)**.

Formalmente, si tenemos un conjunto de entradas válidas (o **instancias**) $E$ y una propiedad $T(x)$, identificamos el problema $A$ con el **conjunto de todas sus entradas positivas**:

$$
A = \{ x \in E \mid T(x) \} \qquad \text{(entradas negativas: } E \setminus A\text{)}
$$

Conviene distinguir bien **tres niveles de abstracción**:
1. **Entradas (instancias):** los objetos concretos (un grafo, un entero, una fórmula booleana).
2. **Problemas:** conjuntos de entradas positivas (ej. `3-COLOR` es el conjunto de todos los grafos que se pueden pintar con 3 colores).
3. **Clases de complejidad:** conjuntos de problemas que comparten un mismo umbral de recursos (ej. $\text{P}$, $\text{NP}$, $\text{EXP}$).

### ¿Por qué bastan los problemas decisionales?
Muchos problemas reales son de **optimización** (*«¿cuál es el camino más corto?»*) o de **búsqueda** (*«encuentra una solución»*). Parece que preguntar solo SÍ/NO sea perder información, pero casi siempre podemos convertirlos en problemas decisionales **equivalentes** añadiendo una cota o fijando decisiones parciales:

| Problema original | Versión decisional equivalente |
| :--- | :--- |
| **Camino más corto** entre $u$ y $v$ | ¿Existe un camino de $u$ a $v$ de longitud $\le k$? *(probando $k = 0, 1, 2, \dots$ o haciendo búsqueda binaria encontramos el mínimo)*. |
| **Viajante de comercio (TSP)** | ¿Existe un recorrido por las $n$ ciudades que vuelva al origen con coste total $\le k$? |
| **Mochila 0/1** | ¿Existe una selección de objetos con peso total $\le C$ y valor total $\ge V$? |

### El ejemplo de las $n$-reinas: una versión inútil vs. una versión útil
Imaginemos que queremos colocar $n$ reinas en un tablero $n \times n$ sin que se amenacen:
* **1.ª versión decisional (demasiado simple):** *Dado $n$, ¿existe alguna configuración válida?* Se sabe que la respuesta es **NO** solo para $n = 2, 3$ y **SÍ** para todo lo demás. Esto se decide en $\Theta(1)$ mirando $n$, pero no nos ayuda nada a **colocar** las reinas.
* **2.ª versión decisional (equivalente al problema de búsqueda):** *Dado $n$ y $k \le n$ columnas prefijadas $r_1, \dots, r_k$, ¿se puede completar el tablero colocando la reina de la fila $i$ en la columna $r_i$ para todo $i \le k$?*
  Si disponemos de un **oráculo** (una caja negra) que responde a esta versión decisional, podemos construir toda la solución fila por fila:
  1. Para la fila $1$, preguntamos sucesivamente si hay solución con $r_1 = 1$, $r_1 = 2$, etc. Cuando nos diga **SÍ** (como mucho $n$ preguntas), fijamos $r_1$.
  2. Con $r_1$ fijado, hacemos lo mismo para encontrar $r_2$ (como mucho $n - 1$ columnas disponibles), y así hasta la fila $n$.
  
  En total hacemos como mucho $n + (n - 1) + \dots + 1 = \frac{n(n + 1)}{2} = \Theta(n^2)$ consultas. Si el oráculo es polinómico, reconstruir la solución completa también lo es.

### La función de tamaño $|x|$ y la trampa de los números grandes
La complejidad de un algoritmo **no** se mide respecto al valor numérico de la entrada, sino respecto a **su tamaño $|x|$**: el número de bits o símbolos necesarios para codificarla en un ordenador.

Para un natural $x \ge 1$ codificado en binario:

$$
|x| = \lfloor \log_2 x \rfloor + 1
$$

Por ejemplo, representar el número $x = 1024 = 2^{10}$ ocupa $|1024| = \lfloor \log_2 1024 \rfloor + 1 = 11$ bits.

> **¡Cuidado! Por qué comprobar todos los divisores de $x$ es exponencial:**
> Un algoritmo ingenuo para decidir si $x$ es compuesto prueba todos los candidatos $y = 2, 3, \dots, x - 1$ y mira si $y$ divide a $x$. Hace $\mathcal{O}(x)$ iteraciones, que a primera vista parece «lineal». Pero la entrada tiene tamaño $n = |x| \approx \log_2 x$, es decir, $x \approx 2^n$. Por tanto, el coste real en función del tamaño de la entrada es $\mathcal{O}(2^n)$: **exponencial**.

---

## 7.2. Las clases $\text{P}$, $\text{NP}$ y $\text{EXP}$

Decimos que un algoritmo determinista $\mathcal{A} : E \to \{0, 1\}$ **decide** un problema $A$ si devuelve `1` para toda entrada positiva ($x \in A$) y `0` para toda entrada negativa ($x \notin A$). Si su coste en el caso peor es $\mathcal{O}(t(|x|))$, decimos que **$A \in \text{TIME}(t)$**.

Como vimos en el Tema 1 (tablas de Garey y Johnson), un algoritmo polinómico ($n, n^2, n^5$) sigue siendo viable cuando $n$ crece o mejora el hardware, mientras que uno exponencial ($2^n, 3^n$) explota rápidamente hasta tardar años o siglos para tamaños de $n = 40$ o $50$. Por eso agrupamos las funciones de tiempo en dos grandes clases:

| Clase | Definición formal | Significado intuitivo | Ejemplos conocidos |
| :--- | :--- | :--- | :--- |
| **$\text{P}$** | $\bigcup_{k > 0} \text{TIME}(n^k)$ | Problemas **tratables**: sabemos *encontrar* la respuesta en tiempo polinómico. | `CONECTIVIDAD`, `ACCESIBILIDAD`, `CAMINO CORTO`, `2-COLOR`, `PRIMALIDAD`. |
| **$\text{EXP}$** | $\bigcup_{k > 0} \text{TIME}(2^{n^k})$ | Problemas resolubles en tiempo exponencial (*intratables* si $\notin \text{P}$). | `3-COLOR`, `VIAJANTE`, `PARADA ACOTADA`. |

> **Anécdota sobre `PRIMALIDAD`:** Hasta 2002/2003 se pensaba que decidir si un número es primo requería tiempo exponencial. Cuando se demostró que `PRIMALIDAD` $\in \text{P}$ (algoritmo AKS), la criptografía basada en factorización no cayó: el algoritmo dice si un número tiene divisores o no (por argumentos de conteo), pero **no es constructivo** y sigue sin saber encontrar ningún factor en tiempo polinómico.

### ¿Existen problemas fuera de $\text{P}$ e incluso fuera de $\text{EXP}$?
* **Separación $\text{P} \subsetneq \text{EXP}$:** Todo algoritmo polinómico también se puede acotar por $2^n$ (por tanto $\text{P} \subseteq \text{EXP}$), y además se sabe que **$\text{P} \neq \text{EXP}$** (existen problemas en $\text{EXP}$ que es imposible resolver en tiempo polinómico, como la `PARADA ACOTADA`: dados $P$, $e$ y $k$, decidir si el programa $P(e)$ se detiene en como mucho $k$ pasos).
* **Problemas indecidibles:** Aún más allá de $\text{EXP}$ hay problemas para los cuales está demostrado que **no puede existir ningún algoritmo** que los resuelva en tiempo finito. El ejemplo clásico es el **problema de la parada (*Halting Problem*)**: dado un programa $P$ y una entrada $e$, decidir si $P(e)$ acabará deteniéndose algún día o entrará en bucle infinito (si lo ejecutas y todavía no ha terminado, nunca sabes si se detendrá dentro de 5 minutos o nunca).

---

### La clase $\text{NP}$: intuición y definición formal

Un error muy frecuente es pensar que $\text{NP}$ significa *«No Polinómico»*. ¡Es falso! $\text{NP}$ viene del inglés ***Nondeterministic Polynomial time*** (tiempo polinómico indeterminista).

Para entenderla sin tecnicismos, piensa en la diferencia entre **resolver un problema** y **comprobar una solución**:
* **$\text{P}$:** problemas de los que podemos **encontrar** la solución en tiempo polinómico.
* **$\text{NP}$:** problemas de los que, si alguien nos da una **pista o solución candidata (testigo)**, podemos **verificar** en tiempo polinómico si es correcta.

Por ejemplo, encontrar un **ciclo hamiltoniano** en un grafo grande (visitar todos los vértices una sola vez y volver al inicio) parece muy difícil. Pero si un amigo te pasa una lista concreta de vértices, comprobar que ningún vértice se repite y que todas las aristas consecutivas existen se hace en un momento.

### Definición formal vía verificador y testigos
Un problema decisional $A$ sobre entradas $E$ pertenece a **$\text{NP}$** si existen:
1. Un conjunto $E'$ de posibles **testigos** (o *certificados*).
2. Un polinomio $p(n)$ que acota el tamaño del testigo.
3. Un algoritmo determinista de tiempo polinómico $\mathcal{V} : E \times E' \to \{0, 1\}$, llamado **verificador**,

tales que para toda entrada $x \in E$:

$$
x \in A \implies \exists y \in E' \text{ con } |y| \le p(|x|) \text{ tal que } \mathcal{V}(x, y) = 1
$$

$$
x \notin A \implies \forall y \in E' \text{ con } |y| \le p(|x|) \text{ tenemos } \mathcal{V}(x, y) = 0
$$

> **Fíjate en dos detalles esenciales de esta definición:**
> 1. **La asimetría SÍ / NO:** Para convencer de que una instancia es **positiva** ($x \in A$), basta que exista **al menos un** testigo válido que pase el verificador. En cambio, si la instancia es **negativa** ($x \notin A$), **ningún** testigo posible (¡ni haciendo trampas!) puede engañar al verificador.
> 2. **¿Por qué hace falta la cota polinómica $|y| \le p(|x|)$?** Si aceptáramos testigos de tamaño exponencial $2^n$, el verificador tardaría tiempo exponencial solo en *leer* el testigo, y se rompería la idea de verificación rápida.

### Definición alternativa vía indeterminismo (`ELEGIR`)
Equivalentemente, en las transparencias también se define $\text{NP}$ mediante algoritmos polinómicos con una instrucción mágica `ELEGIR(x)` que se bifurca en paralelo para cada valor posible $y \in \{0, \dots, x\}$ como un árbol de cálculo, devolviendo `1` si **alguna** rama acaba devolviendo `1`. El valor elegido por las instrucciones `ELEGIR` juega exactamente el papel del testigo, y el camino de comprobación es el verificador.

---

### Cuatro ejemplos paso a paso de pertenencia a $\text{NP}$

Para demostrar que un problema $X \in \text{NP}$, siempre debemos concretar **3 piezas**: el testigo $y$, su tamaño polinómico $|y| \le p(|x|)$ y el verificador polinómico $\mathcal{V}(x, y)$.

### 1. `COMPUESTOS` $\in \text{NP}$
$$\text{COMPUESTOS} = \{ x \in \mathbb{N} \mid \exists y \text{ con } 1 < y < x \text{ e } y \text{ divide a } x \}$$
* **Testigo:** Un posible divisor $y \in \mathbb{N}$ (por ejemplo, para $x = 27$, el testigo es $y = 3$).
* **Tamaño polinómico:** Como $y < x$, tenemos $|y| \le |x|$ (polinomio $p(n) = n$).
* **Verificador $\mathcal{V}(x, y)$:** Comprueba en tiempo polinómico (división entera sobre los $|x|$ bits) si $1 < y < x$ y $x \bmod y = 0$.
  * Si $x$ es compuesto, tiene algún divisor propio $y$ que devuelve `1`. Si $x$ es primo, ningún $y$ lo divide y siempre devuelve `0`.

### 2. `3-COLOR` $\in \text{NP}$
$$\text{3-COLOR} = \{ G = (V, E) \mid G \text{ es 3-coloreable} \}$$
* **Testigo:** Una función de coloración $c : V \to \{0, 1, 2\}$ (p. ej. *verde, amarillo, azul*), representable como una tupla $(c_1, \dots, c_n)$ con $n = |V|$.
* **Tamaño polinómico:** Cada color requiere $2$ bits, por tanto $|c| = 2n \le 2|G|$ (lineal respecto al tamaño del grafo).
* **Verificador $\mathcal{V}(G, c)$:**
  ```text
  para toda arista {u, v} de E:
      si c(u) == c(v) entonces devolver 0
  devolver 1
  ```
  * **Coste:** Iterar por todas las aristas del grafo y comparar los colores en los extremos cuesta $\Theta(n + m) \cdot \Theta(1) = \Theta(n + m)$, que es polinómico.
  * **Corrección:** Si $G$ es 3-coloreable, existe al menos una asignación válida $c$ donde $\mathcal{V}(G, c) = 1$. Si $G$ no lo es (por ejemplo, contiene un subgrafo completo $K_4$ de 4 vértices conectados entre sí), lo pintes como lo pintes siempre quedará alguna arista con los dos extremos del mismo color, así que $\mathcal{V}$ devolverá `0` para todo testigo.

### 3. `PARTICIÓN` (caso concreto de `SUBSET-SUM`) $\in \text{NP}$
Dado un multiconjunto de naturales $S$, queremos decidir si se puede partir en dos subconjuntos $A$ y $B$ con la misma suma ($\sum_{a \in A} a = \sum_{b \in B} b$).
* *Ejemplo positivo:* $S = \{3, 7, 2, 1, 8, 5, 3, 2, 3\}$ suma $34$. Se puede partir en $A = \{3, 7, 5, 2\}$ (suma $17$) y $B = \{2, 1, 8, 3, 3\}$ (suma $17$).
* *Cuidado con la trampa:* ¡Que la suma total sea par **no** garantiza solución! El conjunto $S = \{4, 8, 2\}$ suma $14$ (par), pero como todos los números son pares es imposible obtener suma $7$ en cada lado.
* **Testigo:** Una pareja $(A, B)$ de multiconjuntos de naturales.
* **Tamaño polinómico:** $|(A, B)| = |S|$ (o $n$ bits indicando si cada elemento va a $A$ o a $B$), por tanto lineal en $|S|$.
* **Verificador $\mathcal{V}(S, (A, B))$:**
  1. Comprueba que $(A, B)$ es realmente una **partición** de $S$ (no se descarta ningún elemento ni se inventan nuevos).
  2. Comprueba que $\text{sum}(A) = \text{sum}(B)$.
  * Devuelve `1` si se cumplen ambas condiciones, y `0` en caso contrario. Todo se comprueba en tiempo lineal respecto al tamaño de entrada.

### 4. `k-CLICA` $\in \text{NP}$
$$\text{CLICA} = \{ (G, k) \mid G \text{ tiene un subgrafo completo de } k \text{ vértices} \}$$
*(Un subgrafo es completo —o clica— si todos sus vértices están conectados todos con todos).*
* **Testigo:** Un subconjunto de vértices $S \subseteq V$ de tamaño $|S| = k$.
* **Tamaño polinómico:** Como $S \subseteq V$ (si $k > |V|$ no puede haber solución), $|S| \le |G|$.
* **Verificador $\mathcal{V}((G, k), S)$:**
  ```text
  si |S| != k entonces devolver 0
  para cada u de S:
      para cada v de S:
          si u != v y {u, v} no pertenece a E entonces devolver 0
  devolver 1
  ```
  * **Coste:** El doble bucle hace $k^2$ pasos, y comprobar si $\{u, v\} \in E$ cuesta $\mathcal{O}(n)$ en listas de adyacencia ($\mathcal{O}(1)$ en matriz), dando un coste total polinómico $\mathcal{O}(k^2 \cdot n)$ (y como $k \le n$, $\mathcal{O}(n^3)$).

---

### Jerarquía $\text{P} \subseteq \text{NP} \subseteq \text{EXP}$ y el problema $\text{P} \stackrel{?}{=} \text{NP}$

Como $\text{P}$ trata de *encontrar* soluciones y $\text{NP}$ de *verificarlas*, a priori no es evidente cómo encaja $\text{NP}$ con $\text{P}$ y $\text{EXP}$. Estas dos demostraciones sitúan a $\text{NP}$ justo en el medio:

### Teorema 1: $\text{P} \subseteq \text{NP}$
*Intuición:* Si ya sabes resolver el problema rápidamente tú solo, no necesitas ninguna pista para verificarlo.

**Demostración formal:**
Sea $X \in \text{P}$ un problema sobre entradas $E$. Por definición de $\text{P}$, existe un algoritmo determinista $\mathcal{A} : E \to \{0, 1\}$ de tiempo polinómico que lo decide ($x \in X \implies \mathcal{A}(x) = 1$, y $x \notin X \implies \mathcal{A}(x) = 0$).

Para probar que $X \in \text{NP}$, elegimos:
* **Conjunto de testigos:** $E' = \{2\}$ (un elemento fijo cualquiera, ya que no sabemos ni necesitamos saber qué forma tienen las soluciones de $X$).
* **Polinomio de tamaño:** $p(n) = \mathcal{O}(1)$ (tamaño constante).
* **Verificador:** $\mathcal{V}(x, y) := \mathcal{A}(x)$ (tira $y$ a la basura y ejecuta directamente $\mathcal{A}$ sobre $x$).

Comprobamos las condiciones:
1. $\mathcal{V}$ es polinómico porque solo ejecuta $\mathcal{A}$, que es polinómico.
2. Si $x \in X \implies \mathcal{A}(x) = 1 \implies$ para $y = 2 \in E'$ tenemos $\mathcal{V}(x, 2) = \mathcal{A}(x) = 1$.
3. Si $x \notin X \implies \mathcal{A}(x) = 0 \implies$ para todo $y \in E'$ tenemos $\mathcal{V}(x, y) = \mathcal{A}(x) = 0$.

Por tanto, $X \in \text{NP}$. $\blacksquare$

### Teorema 2: $\text{NP} \subseteq \text{EXP}$
*Intuición:* Si una pista tiene tamaño como mucho polinómico $p(n)$, el número total de posibles pistas es como mucho $2^{p(n)}$. ¡Podemos probarlas todas por fuerza bruta!

**Demostración formal:**
Sea $X \in \text{NP}$. Existen un conjunto de testigos $E'$, un verificador polinómico $\mathcal{V}$ de coste acotado por un polinomio $q(n)$ y un polinomio $p(n)$ tal que todo testigo válido tiene tamaño $|y| \le p(|x|)$.

Construimos un algoritmo determinista para resolver $X$:
```text
dada entrada x de tamaño n = |x|:
    para cada cadena binaria y de longitud <= p(n):
        si V(x, y) == 1 entonces devolver 1
    devolver 0
```
Comprobémoslo:
1. **Corrección:**
   * Si $x \in X$, por definición de $\text{NP}$ existe algún $y \in E'$ con $|y| \le p(n)$ tal que $\mathcal{V}(x, y) = 1$. El bucle lo acabará encontrando y devolverá `1`.
   * Si $x \notin X$, para todo $y$ con $|y| \le p(n)$ tenemos $\mathcal{V}(x, y) = 0$. El bucle los probará todos sin éxito y devolverá `0`.
2. **Coste exponencial:** Como un testigo ocupa como mucho $p(n)$ bits, hay $\sum_{i=0}^{p(n)} 2^i = 2^{p(n)+1} - 1 = \mathcal{O}(2^{p(n)})$ posibles candidatos. Cada vuelta del bucle ejecuta $\mathcal{V}(x, y)$ en tiempo $q(n)$. El coste total en el caso peor es:
   $$
   \mathcal{O}\bigl(q(n) \cdot 2^{p(n)}\bigr)
   $$
   *(por ejemplo, si $q(n) = n^3$ y $p(n) = n^2$, cuesta $n^3 \cdot 2^{n^2} \in \mathcal{O}(2^{n^k})$ para un $k$ suficientemente grande)*. Por tanto, $X \in \text{EXP}$. $\blacksquare$

### Las 3 posibilidades para $\text{P} \stackrel{?}{=} \text{NP}$
Sabemos que $\text{P} \subseteq \text{NP} \subseteq \text{EXP}$ y que **$\text{P} \neq \text{EXP}$**. Esto deja solo tres escenarios lógicamente posibles:

:::pnpviz
:::

Nadie ha conseguido demostrar si $\text{P} = \text{NP}$ o $\text{P} \neq \text{NP}$ (es uno de los *Problemas del Milenio* dotado con 1 millón de dólares). La comunidad científica trabaja bajo la hipótesis **(a)**: que verificar es estrictamente más fácil que resolver ($\text{P} \subsetneq \text{NP}$).

---

## 7.3. Reducciones polinómicas ($\le_p$)

Una **reducción** no es más que una **traducción entre problemas**. Imagina que necesitas resolver el problema $A$, pero solo tienes un programa (una «caja negra») que resuelve el problema $B$. Si puedes traducir cualquier entrada de $A$ en una entrada equivalente de $B$ rápidamente, podrás usar el programa de $B$ para resolver $A$.

### Definición formal y lectura del símbolo $A \le_p B$
Decimos que **$A$ se reduce polinómicamente a $B$** (escrito **$A \le_p B$**) si existe un algoritmo determinista $\mathcal{F} : E \to E'$ que cumple **3 condiciones**:

1. **Tiempo polinómico:** Calcular $\mathcal{F}(x)$ cuesta tiempo polinómico respecto a $|x|$.
2. **Tamaño polinómico:** El tamaño de la salida $|\mathcal{F}(x)|$ es polinómico respecto a $|x|$ *(¡no vale generar una traducción de tamaño $2^n$!)*.
3. **Preservación de respuestas:** Para toda entrada $x \in E$:
   $$x \in A \iff \mathcal{F}(x) \in B$$

> **Cómo leer el símbolo $A \le_p B$ y cómo demostrar la doble implicación:**
> * Lee $A \le_p B$ como: **«$A$ es como mucho tan difícil como $B$»** (dicho de otro modo, $B$ es *al menos tan difícil* como $A$).
> * En la práctica, la condición $x \notin A \implies \mathcal{F}(x) \notin B$ se suele demostrar por su **contrarrecíproco** ($P \Rightarrow Q \equiv \neg Q \Rightarrow \neg P$), que es mucho más cómodo:
>   * **($\implies$)** Si $x \in A \implies \mathcal{F}(x) \in B$ *(si el original tiene solución, la traducción también)*.
>   * **($\Longleftarrow$)** Si $\mathcal{F}(x) \in B \implies x \in A$ *(si la traducción tiene solución, el original también)*.

### Ejemplo de calentamiento: `PARES` $\le_p$ `IMPARES`
* `PARES`: dado $x \in \mathbb{N}$, decidir si $x$ es par.
* `IMPARES`: dado $y \in \mathbb{N}$, decidir si $y$ es impar.
* **Reducción:** $\mathcal{F}(x) = x + 1$.
  * Sumar $1$ cuesta tiempo lineal en los bits de $x$ y ocupa $\le |x| + 1$ bits.
  * $x$ es par $\iff x + 1$ es impar. Por tanto, `PARES` $\le_p$ `IMPARES`.

### Ejemplo completo: `MOCHILA` $\le_p$ `INECUACIONES LINEALES 0-1` (`0-1 ILP`)
* **`MOCHILA`:** Dada una capacidad $C$, un valor mínimo $V$, y $n$ objetos con pesos $p_1, \dots, p_n$ y valores $v_1, \dots, v_n$, ¿existe una selección $S \subseteq \{1, \dots, n\}$ tal que $\sum_{i \in S} p_i \le C$ y $\sum_{i \in S} v_i \ge V$?
* **`INECUACIONES LINEALES 0-1` (`0-1 ILP`):** Dados una matriz $A$ de $m \times n$ enteros y un vector $b$ de $m$ enteros, ¿existe un vector binario $x \in \{0, 1\}^n$ tal que $Ax \ge b$?
  *(Por ejemplo: $2x + 3y - 2z \ge 4$, $x + 2z \ge 1$, $x + y + z \ge 1$ tiene solución binaria $x=1, y=1, z=0$).*

### ¿Cómo hacemos la traducción?
Consideremos un ejemplo concreto de `MOCHILA` con $C = 10$, $V = 7$ y $n = 4$ objetos:

| Objeto $i$ | $1$ | $2$ | $3$ | $4$ |
| :--- | :---: | :---: | :---: | :---: |
| **Peso $p_i$** | $8$ | $4$ | $5$ | $3$ |
| **Valor $v_i$** | $3$ | $6$ | $2$ | $5$ |

Creamos una variable binaria $x_i \in \{0, 1\}$ para cada objeto con la intuición **$x_i = 1 \iff$ cojo el objeto $i$**. Las dos condiciones de la mochila se escriben:
* Peso total $\le 10$: $8x_1 + 4x_2 + 5x_3 + 3x_4 \le 10$. Como `0-1 ILP` exige desigualdades $\ge$, multiplicamos por $-1$:
  $$-8x_1 - 4x_2 - 5x_3 - 3x_4 \ge -10$$
* Valor total $\ge 7$:
  $$3x_1 + 6x_2 + 2x_3 + 5x_4 \ge 7$$

En general, para cualquier entrada de `MOCHILA`, $\mathcal{F}$ genera las dos inecuaciones $\sum_{i=1}^n (-p_i)x_i \ge -C$ y $\sum_{i=1}^n v_i x_i \ge V$:
1. **Tiempo y tamaño polinómicos:** Solo copiamos los $2n + 2$ coeficientes haciendo una pasada lineal.
2. **($\implies$)** Si la mochila tiene una selección válida $S$ (ej. $S = \{2, 3\}$, peso $4 + 5 = 9 \le 10$ y valor $6 + 2 = 8 \ge 7$), ponemos $x_i = 1$ si $i \in S$ y $0$ en caso contrario ($x = (0, 1, 1, 0)$), que satisface automáticamente ambas inecuaciones.
3. **($\Longleftarrow$)** Si el sistema tiene una solución binaria $x \in \{0, 1\}^n$ (ej. $x = (0, 1, 0, 1)$), elegimos $S = \{i \mid x_i = 1\} = \{2, 4\}$ (peso $4 + 3 = 7 \le 10$ y valor $6 + 5 = 11 \ge 7$), que es una selección válida para la mochila.

---

### Propiedades fundamentales de las reducciones

1. **Reflexividad:** $A \le_p A$ (mediante la función identidad $\mathcal{F}(x) = x$).
2. **Transitividad:** Si $A \le_p B$ vía $\mathcal{F}$ y $B \le_p C$ vía $\mathcal{G}$, entonces $A \le_p C$ componiendo ambas traducciones ($\mathcal{G} \circ \mathcal{F}$).
3. **Cierre de $\text{P}$ por reducciones:** Si $A \le_p B$ y $B \in \text{P}$, entonces **$A \in \text{P}$**.
   *(Contrapositivo muy útil: si $A \notin \text{P}$ y $A \le_p B$, entonces $B \notin \text{P}$).*

### Demostración del cierre de $\text{P}$
Supongamos que $A \le_p B$ vía una reducción $\mathcal{F}$ de coste polinómico $p(n)$ y que $B$ se resuelve con un algoritmo polinómico $\mathcal{B}$ de coste $q(m)$. Para resolver $A$ sobre una entrada $x$ de tamaño $n = |x|$:
1. Calculamos $x' = \mathcal{F}(x)$ en tiempo $p(n)$. Por definición de reducción, $|x'| \le r(n)$ para algún polinomio $r(n)$.
2. Ejecutamos $\mathcal{B}(x')$ en tiempo $q(|x'|) \le q(r(n))$ y devolvemos el resultado.
* **Corrección:** $x \in A \iff \mathcal{F}(x) \in B \iff \mathcal{B}(\mathcal{F}(x)) = 1$.
* **Tiempo total:** $p(n) + q(r(n))$. Como la suma y la composición de polinomios siempre da un polinomio, el nuevo algoritmo para $A$ es polinómico $\implies A \in \text{P}$. $\blacksquare$

---

## 7.4. Teoría de la $\text{NP}$-completitud

En el libro clásico de Garey y Johnson hay tres viñetas famosas de un ingeniero que no encuentra un algoritmo eficiente para el problema que le pide el jefe:
1. *«No encuentro ningún algoritmo eficiente, debo de ser demasiado torpe.»*
2. *«¡No encuentro ningún algoritmo eficiente porque es imposible!»* (pero esto a menudo no sabemos demostrarlo, porque implicaría probar $\text{P} \neq \text{NP}$).
3. *«No encuentro ningún algoritmo eficiente, ¡pero **todos estos científicos famosos tampoco**!»*

Esta tercera opción es exactamente la **teoría de la $\text{NP}$-completitud**: demostrar que un problema es al menos tan difícil como *todos* los problemas de $\text{NP}$ juntos.

### Definiciones: $\text{NP}$-difícil vs. $\text{NP}$-completo
* **$\text{NP}$-difícil (*NP-hard*):** Un problema $A$ es $\text{NP}$-difícil si todo problema de $\text{NP}$ se reduce a él en tiempo polinómico:
  $$\forall B \in \text{NP},\quad B \le_p A$$
  *(Nota: $A$ **no** hace falta que pertenezca a $\text{NP}$; de hecho, problemas indecidibles como el Halting Problem son $\text{NP}$-difíciles).*
* **$\text{NP}$-completo ($\text{NP-C}$):** Un problema $A$ es $\text{NP}$-completo si cumple las dos condiciones:
  1. **$A \in \text{NP}$**
  2. **$A$ es $\text{NP}$-difícil**

  Los problemas $\text{NP}$-completos son los problemas **más difíciles de dentro de $\text{NP}$**.

### Proposición clave: todos caen juntos
> **Proposición:** Sea $A$ un problema $\text{NP}$-completo. Entonces:
> $$\text{P} = \text{NP} \iff A \in \text{P}$$

**Demostración:**
* **($\implies$):** Asumimos $\text{P} = \text{NP}$. Como $A$ es $\text{NP}$-completo, en particular $A \in \text{NP}$. Por tanto $A \in \text{P}$.
* **($\Longleftarrow$):** Asumimos $A \in \text{P}$. Ya sabemos que $\text{P} \subseteq \text{NP}$, así que solo falta demostrar $\text{NP} \subseteq \text{P}$. Tomamos un problema cualquiera $X \in \text{NP}$. Como $A$ es $\text{NP}$-completo, es $\text{NP}$-difícil, y por definición $X \le_p A$. Como $A \in \text{P}$, por el cierre de $\text{P}$ por reducciones tenemos $X \in \text{P}$. $\blacksquare$

**Corolario:** Si existe *un solo* problema $\text{NP}$-completo $A \in \text{P}$, entonces $\text{P} = \text{NP}$ y **todo** problema $\text{NP}$-completo $B$ pasa automáticamente a estar en $\text{P}$ (o todos son polinómicos, o ninguno lo es).

---

### El primer problema $\text{NP}$-completo: Teorema de Cook-Levin (1971)

Para usar reducciones necesitamos un primer problema $\text{NP}$-completo demostrado «a pelo». Este papel lo hace la satisfactibilidad de fórmulas booleanas:
* Una **fórmula booleana** combina variables booleanas con $\lor$ (OR), $\land$ (AND) y $\neg$ (NOT).
* Un **literal** es una variable afirmada ($x$) o negada ($\neg x$). Una **cláusula** es una disyunción de literals ($x \lor \neg y \lor z$).
* Una fórmula está en **Forma Normal Conjuntiva (CNF)** si es una conjunción ($\land$) de cláusulas. Ejemplo:
  $$F(x, y, z) = (x \lor \neg y \lor z) \land (\neg x \lor \neg z)$$
* Una fórmula es **satisfactible** si existe una asignación de valores `0`/`1` a las variables que hace la fórmula cierta (aquí, $x=1, y=0, z=0$).

Definimos `SAT` (fórmulas booleanas satisfactibles) y `CNF-SAT` (fórmulas en CNF satisfactibles).

> **Teorema de Cook-Levin (1971):** `SAT` y `CNF-SAT` son **$\text{NP}$-completos**.

**Idea de la demostración para `CNF-SAT`:**
1. **`CNF-SAT` $\in \text{NP}$:** El testigo es la asignación $\alpha$ de $n$ bits (un bit por variable, por tanto $|\alpha| = n \le |F|$). El verificador sustituye los valores de $\alpha$ y evalúa cada cláusula y la conjunción final en tiempo polinómico.
2. **`CNF-SAT` es $\text{NP}$-difícil:** La idea central es que cualquier algoritmo polinómico sobre bits (en concreto, el verificador $\mathcal{V}_x(y)$ de un problema cualquiera $A \in \text{NP}$ con entrada $x$ fijada) se puede simular con un circuito lógico de puertas AND, OR y NOT de tamaño polinómico, que se traduce en una fórmula $F_{\mathcal{V}_x}(y)$ en CNF satisfactible $\iff \exists y\ \mathcal{V}(x, y) = 1 \iff x \in A$.

---

### Cómo demostrar que un problema es $\text{NP}$-completo en la práctica

La definición formal de $\text{NP}$-difícil nos obligaría a construir infinitas reducciones (desde cada problema de $\text{NP}$ hacia el nuestro). Esta proposición nos evita tener que hacerlo:

> **Caracterización práctica:** Un problema $A$ es $\text{NP}$-difícil $\iff$ existe **un** problema $Y$ ya conocido como $\text{NP}$-difícil tal que **$Y \le_p A$**.

**Demostración:**
* **($\implies$):** Si $A$ es $\text{NP}$-difícil, todo problema de $\text{NP}$ se reduce a él. Elegimos $Y = \text{SAT}$ (que por Cook-Levin es $\text{NP}$-completo, por tanto $Y \in \text{NP}$ y $Y \in \text{NP-difícil}$). Como $Y \in \text{NP}$, tenemos directamente $Y \le_p A$.
* **($\Longleftarrow$):** Supongamos que tenemos un $Y$ $\text{NP}$-difícil con $Y \le_p A$. Tomamos cualquier $X \in \text{NP}$: como $Y$ es $\text{NP}$-difícil, tenemos $X \le_p Y$; y por transitividad con $Y \le_p A$, obtenemos $X \le_p A$. Por tanto $A$ es $\text{NP}$-difícil. $\blacksquare$

### Receta para demostrar que $B$ es $\text{NP}$-completo
1. **Probar $B \in \text{NP}$:** definir testigo, justificar tamaño polinómico y describir un verificador de coste polinómico.
2. **Probar que $B$ es $\text{NP}$-difícil:** elegir un problema $A \in \text{NP-C}$ ya conocido y construir una reducción polinómica **$A \le_p B$** (coste y tamaño polinómicos + $\implies$ y $\Longleftarrow$).

> **¡Atención al sentido de la flecha $\le_p$!**
> * Para demostrar que $X$ es **fácil** ($\in \text{P}$): reduce **hacia uno fácil** ($X \le_p \text{Fácil}$).
> * Para demostrar que $X$ es **difícil** ($\text{NP}$-difícil): reduce **desde uno difícil** ($\text{Difícil} \le_p X$). Reducir $X \le_p \text{Difícil}$ solo prueba que $X$ no es *más* difícil que él, ¡pero no prueba que $X$ sea difícil!

---

## 7.5. Frontera $\text{P}$ vs. $\text{NP-C}$ y reducciones clásicas

A menudo, un problema $\text{NP}$-completo tiene casos particulares restringidos que sí están en $\text{P}$. Veamos los problemas canónicos del curso y **por qué** caen a un lado o al otro:

| Problema | Pregunta decisional | Testigo ($\in \text{NP}$) | Clase |
| :--- | :--- | :--- | :---: |
| **`1-SAT`** | Fórmula CNF con $1$ literal por cláusula: ¿es satisfactible? | Asignación booleana | **$\text{P}$** |
| **`2-SAT`** | Fórmula CNF con $\le 2$ literales por cláusula: ¿es satisfactible? | Asignación booleana | **$\text{P}$** |
| **`3-SAT`** | Fórmula CNF con $\le 3$ literales por cláusula: ¿es satisfactible? | Asignación booleana | **$\text{NP-C}$** |
| **`CLICA`** | ¿El grafo $G$ tiene un subgrafo completo de $k$ vértices? | Conjunto $C \subseteq V$ de tamaño $k$ | **$\text{NP-C}$** |
| **`SI`** | ¿El grafo $G$ tiene $k$ vértices no adyacentes dos a dos (independiente)? | Conjunto $H \subseteq V$ de tamaño $k$ | **$\text{NP-C}$** |
| **`RV`** | ¿El grafo $G$ tiene $k$ vértices que tocan todas las aristas (recubrimiento)? | Conjunto $R \subseteq V$ de tamaño $k$ | **$\text{NP-C}$** |
| **`k-COLOR`** ($k \le 2$) | ¿Se puede pintar $G$ con $\le k$ colores sin adyacentes iguales? | Asignación de colores | **$\text{P}$** |
| **`k-COLOR`** ($k \ge 3$) | ¿Se puede pintar $G$ con $\le k$ colores sin adyacentes iguales? | Asignación de colores | **$\text{NP-C}$** |

---

### 1. La familia `k-SAT`: por qué $2$ es fácil y $3$ explota

* **`1-SAT` $\in \text{P}$:** Cada cláusula fuerza el valor de una variable. La fórmula es satisfactible $\iff$ no aparecen a la vez $x$ y $\neg x$ (comprobable en tiempo lineal).
* **`2-SAT` $\in \text{P}$:** Toda cláusula de 1 o 2 literales equivale a dos implicaciones lógicas:
  $$(a \lor b) \equiv (\neg a \implies b) \land (\neg b \implies a), \qquad (a) \equiv (\neg a \implies a)$$
  Construimos un **grafo dirigido** con vértices $x$ y $\neg x$ para cada variable y un arco $u \to v$ para cada implicación $u \implies v$.
  * *Lema:* La fórmula es insatisfactible $\iff$ existe alguna variable $x$ con camino dirigido de $x$ a $\neg x$ **y** de $\neg x$ a $x$ (si $x=1$ fuerza $\neg x=1$ y viceversa, hay contradicción inevitable). Esto se comprueba en tiempo polinómico buscando caminos (BFS/DFS o componentes fuertemente conexas).

* **`CNF-SAT` $\le_p$ `3-SAT` (`3-SAT` $\in \text{NP-C}$):**
  Las cláusulas de tamaño $\le 3$ ya son válidas. Para partir una cláusula larga con $k > 3$ literales, como $(a_1 \lor a_2 \lor a_3 \lor a_4 \lor a_5)$, introducimos variables auxiliares nuevas $z_2, \dots, z_{k-2}$ que hacen de «puente»:
  $$(a_1 \lor a_2 \lor z_2) \land (\neg z_2 \lor a_3 \lor z_3) \land (\neg z_3 \lor a_4 \lor a_5)$$
  * *¿Por qué funciona?* Si todos los $a_i$ fueran falsos, la 1.ª cláusula obligaría a $z_2 = 1$, la 2.ª obligaría a $z_3 = 1$, y la última quedaría $(\neg 1 \lor 0 \lor 0) = 0$ (¡insatisfactible!). En cambio, si algún $a_i$ es cierto (ej. $a_3 = 1$), podemos poner $z_2 = 1$ y $z_3 = 0$ para que todas las nuevas cláusulas sean ciertas. En general:
  $$(a_1 \lor a_2 \lor z_2) \land (\neg z_2 \lor a_3 \lor z_3) \land \dots \land (\neg z_{k-2} \lor a_{k-1} \lor a_k)$$

---

### 2. Reducciones sobre grafos: `CLICA`, `SI` y `RV`

### `CNF-SAT` $\le_p$ `CLICA`
* **Intuición:** Una fórmula en CNF con $m$ cláusulas $C_1, \dots, C_m$ es satisfactible si y solo si podemos **elegir un literal de cada cláusula** de manera que todos los literales elegidos puedan ser ciertos a la vez (ninguna contradicción del tipo $x$ y $\neg x$).
* **Construcción de $\mathcal{R}(F) = (G, m)$:**
  * **Vértices $V$:** Un vértice $(l_i, j)$ por cada ocurrencia de un literal $l_i$ dentro de la cláusula $C_j$.
  * **Aristas $E$:** Conectamos $(l_i, j)$ con $(l_k, j')$ si y solo si:
    1. Son de **cláusulas diferentes** ($j \neq j'$), y
    2. Son **compatibles** ($\neg l_i \neq l_k$, es decir, uno no es la negación del otro).
* **Equivalencia $F \in \text{CNF-SAT} \iff (G, m) \in \text{CLICA}$:**
  * **($\implies$):** Si $\alpha$ satisface $F$, en cada una de las $m$ cláusulas hay al menos un literal cierto bajo $\alpha$. Como todos son ciertos a la vez, no pueden ser contradictorios entre sí y pertenecen a cláusulas diferentes: por tanto, tienen todas las aristas entre ellos y forman una clica de tamaño $m$.
  * **($\Longleftarrow$):** Si $G$ tiene una clica de tamaño $m$, como no hay aristas dentro de una misma cláusula, los $m$ vértices deben estar uno en cada cláusula $C_1, \dots, C_m$. Como están todos conectados, no hay ninguna pareja contradictoria, así que podemos hacer ciertos todos estos $m$ literales a la vez y satisfacer $F$.

### `CLICA` $\le_p$ `SI` (Subconjunto Independiente)
Un conjunto de vértices tiene **todas** las aristas entre sí en $G$ $\iff$ no tiene **ninguna** arista entre sí en el grafo complementario $\overline{G}$ (mismos vértices, invirtiendo aristas por no-aristas).
* **Reducción:** $\mathcal{F}(G, k) = (\overline{G}, k)$.

### `SI` $\le_p$ `RV` (Recubrimiento de Vértices)
* **Intuición:** Un conjunto $H \subseteq V$ es independiente $\iff$ ninguna arista tiene los dos extremos dentro de $H$ $\iff$ toda arista tiene como mínimo un extremo fuera de $H$ (en $V \setminus H$) $\iff$ $V \setminus H$ es un recubrimiento de vértices.
* **Reducción:** Dado $(G, k)$ con $n = |V|$, devolvemos $\mathcal{F}(G, k) = (G, n - k)$.
  * $G$ tiene un subconjunto independiente $H$ de tamaño $k$ $\iff$ $G$ tiene un recubrimiento $V \setminus H$ de tamaño $n - k$.

---

### 3. Reducciones de coloración: `k-COLOR`

* **`1-COLOR` y `2-COLOR` $\in \text{P}$:** Un grafo es 1-coloreable $\iff$ no tiene ninguna arista ($E = \emptyset$). Es 2-coloreable $\iff$ es bipartito (sin ciclos impares), comprobable con un BFS/DFS en $\Theta(n + m)$.

* **`CNF-SAT` $\le_p$ `3-COLOR`:**
  Dada una fórmula $F$ en CNF, queremos construir un grafo $G$ con 3 colores que interpretaremos como **Amarillo = Cierto**, **Rojo = Falso** y **Azul = Base/Auxiliar**:
  1. **Triángulo paleta (`R`, `A`, `Z`):** Conectamos 3 vértices especiales en triángulo. En cualquier 3-coloración tienen colores diferentes; sin pérdida de generalidad los llamamos *Rojo* (`R`), *Amarillo* (`A`) y *Azul* (`Z`).
  2. **Piezas de variables (gadgets):** Para cada variable $x$, creamos un vértice $x$ y un vértice $\overline{x}$, los conectamos entre sí y ambos con `Z` (un triángulo). Esto fuerza a que uno tenga color `A` (*cierto*) y el otro `R` (*falso*).
  3. **Piezas de cláusulas:** Para cada cláusula $(l_1 \lor l_2 \lor \dots \lor l_m)$, se añade una pequeña red de vértices auxiliares conectados a `A` (y a `R` en el extremo final si $m$ es impar) con esta propiedad clave:
     * Si **todos** los literales $l_i$ tienen color `R` (*falso*), los colores disponibles se van bloqueando a lo largo de la cadena y el último vértice queda sin ningún color posible.
     * Si **al menos un** literal tiene color `A` (*cierto*), el bloqueo se rompe y se puede extender una 3-coloración válida.

  Por tanto, $F$ es satisfactible $\iff G$ es 3-coloreable.

* **`3-COLOR` $\le_p$ `k-COLOR` ($k > 3$):**
  Dado un grafo $G$, añadimos $k - 3$ vértices nuevos formando un subgrafo completo $K_{k-3}$, y conectamos cada uno de estos $k - 3$ vértices con **todos** los vértices de $G$.
  * Los $k - 3$ vértices nuevos deben recibir $k - 3$ colores diferentes entre sí y diferentes de los usados en $G$, dejando exactamente $3$ colores libres para pintar $G$. Por tanto, $G \in \text{3-COLOR} \iff G' \in \text{k-COLOR}$.

---

### Árbol resumen de reducciones del tema

:::reductiontreeviz
:::

> **Idea final para el examen:** Que un problema general sea $\text{NP}$-completo (como `CNF-SAT` o `3-COLOR`) **no** impide que variantes con restricciones fuertes estén en $\text{P}$ (como `2-SAT` o `2-COLOR`, o grafo con componentes de tamaño acotado por una constante). Cuando demuestres NP-completitud, asegúrate siempre de dar los 3 pasos de $\text{NP}$ y reducir **desde el problema NP-completo conocido hacia el problema nuevo** ($A_{\text{NP-C}} \le_p B$).
