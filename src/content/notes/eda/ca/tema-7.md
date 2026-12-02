---
title: "Tema 7: Complexitat"
description: "Problemes decisionals i mida d'entrada, classes P, NP i EXP, reduccions polinòmiques, teoria de la NP-completesa (Cook-Levin) i problemes NP-complets clàssics."
readTime: "20 min"
order: 8
draft: false
isNew: true
---

Fins ara, a l'**anàlisi d'algorismes** (Tema 1) ens preguntàvem quants recursos necessita un *algorisme concret* per resoldre un problema. La **teoria de la complexitat** fa un canvi de perspectiva: ja no mira un algorisme aïllat, sinó **tots els algorismes possibles** que resolen un mateix **problema**.

L'objectiu d'aquest tema és classificar els problemes segons la seva dificultat intrínseca i entendre com podem justificar que un problema probablement no admet cap solució eficient.

---

## 7.1. Problemes decisionals i mida de l'entrada

Per poder comparar problemes amb rigor matemàtic, primer simplifiquem l'escenari: treballarem només amb **problemes decisionals**, és a dir, preguntes la resposta de les quals és únicament **SÍ (`1`)** o **NO (`0`)**.

Formalment, si tenim un conjunt d'entrades vàlides (o **instàncies**) $E$ i una propietat $T(x)$, identifiquem el problema $A$ amb el **conjunt de totes les seves entrades positives**:

$$
A = \{ x \in E \mid T(x) \} \qquad \text{(entrades negatives: } E \setminus A\text{)}
$$

Cal distingir bé **tres nivells d'abstracció**:
1. **Entrades (instàncies):** els objectes concrets (un graf, un enter, una fórmula booleana).
2. **Problemes:** conjunts d'entrades positives (ex. `3-COLOR` és el conjunt de tots els grafs que es poden pintar amb 3 colors).
3. **Classes de complexitat:** conjunts de problemes que comparteixen un mateix llindar de recursos (ex. $\text{P}$, $\text{NP}$, $\text{EXP}$).

### Per què n'hi ha prou amb problemes decisionals?
Molts problemes reals són d'**optimització** (*«quin és el camí més curt?»*) o de **cerca** (*«troba una solució»*). Sembla que preguntar només SÍ/NO sigui perdre informació, però gairebé sempre podem convertir-los en problemes decisionals **equivalents** afegint una fita o fixant decisions parcials:

| Problema original | Versió decisional equivalent |
| :--- | :--- |
| **Camí més curt** entre $u$ i $v$ | Existeix un camí de $u$ a $v$ de longitud $\le k$? *(provant $k = 0, 1, 2, \dots$ o fent cerca binària trobem el mínim)*. |
| **Viatjant de comerç (TSP)** | Existeix un recorregut per les $n$ ciutats que torni a l'origen amb cost total $\le k$? |
| **Motxilla 0/1** | Existeix una selecció d'objectes amb pes total $\le C$ i valor total $\ge V$? |

### L'exemple de les $n$-reines: una versió inútil vs. una versió útil
Imaginem que volem col·locar $n$ reines en un tauler $n \times n$ sense que s'amenacin:
* **1a versió decisional (massa simple):** *Donat $n$, existeix alguna configuració vàlida?* Se sap que la resposta és **NO** només per a $n = 2, 3$ i **SÍ** per a tota la resta. Això es decideix en $\Theta(1)$ mirant $n$, però no ens ajuda gens a **col·locar** les reines.
* **2a versió decisional (equivalent al problema de cerca):** *Donat $n$ i $k \le n$ columnes prefixades $r_1, \dots, r_k$, es pot completar el tauler col·locant la reina de la fila $i$ a la columna $r_i$ per a tot $i \le k$?*
  Si disposem d'un **oracle** (una caixa negra) que respon aquesta versió decisional, podem construir tota la solució fila per fila:
  1. Per a la fila $1$, preguntem successivament si hi ha solució amb $r_1 = 1$, $r_1 = 2$, etc. Quan ens digui **SÍ** (com a molt $n$ preguntes), fixem $r_1$.
  2. Amb $r_1$ fixat, fem el mateix per trobar $r_2$ (com a molt $n - 1$ columnes disponibles), i així fins a la fila $n$.
  
  En total fem com a molt $n + (n - 1) + \dots + 1 = \frac{n(n + 1)}{2} = \Theta(n^2)$ consultes. Si l'oracle és polinòmic, reconstruir la solució completa també ho és!

### La funció de mida $|x|$ i el parany dels nombres grans
La complexitat d'un algorisme **no** es mesura respecte al valor numèric de l'entrada, sinó respecte a **la seva mida $|x|$**: el nombre de bits o símbols necessaris per codificar-la en un ordinador.

Per a un natural $x \ge 1$ codificat en binari:

$$
|x| = \lfloor \log_2 x \rfloor + 1
$$

Per exemple, representar el nombre $x = 1024 = 2^{10}$ ocupa $|1024| = \lfloor \log_2 1024 \rfloor + 1 = 11$ bits.

> **Compte! Per què comprovar tots els divisors de $x$ és exponencial:**
> Un algorisme ingenu per decidir si $x$ és compost prova tots els candidats $y = 2, 3, \dots, x - 1$ i mira si $y$ divideix $x$. Fa $\mathcal{O}(x)$ iteracions, que a primera vista sembla «lineal». Però l'entrada té mida $n = |x| \approx \log_2 x$, és a dir, $x \approx 2^n$. Per tant, el cost real en funció de la mida de l'entrada és $\mathcal{O}(2^n)$: **exponencial**.

---

## 7.2. Les classes $\text{P}$, $\text{NP}$ i $\text{EXP}$

Diem que un algorisme determinista $\mathcal{A} : E \to \{0, 1\}$ **decideix** un problema $A$ si retorna `1` per a tota entrada positiva ($x \in A$) i `0` per a tota entrada negativa ($x \notin A$). Si el seu cost en el cas pitjor és $\mathcal{O}(t(|x|))$, diem que **$A \in \text{TIME}(t)$**.

Com vam veure al Tema 1 (taules de Garey i Johnson), un algorisme polinòmic ($n, n^2, n^5$) continua sent viable quan $n$ creix o millora el maquinari, mentre que un d'exponencial ($2^n, 3^n$) explota ràpidament fins a trigar anys o segles per a mides de $n = 40$ o $50$. Per això agrupem les funcions de temps en dues grans classes:

| Classe | Definició formal | Significat intuïtiu | Exemples coneguts |
| :--- | :--- | :--- | :--- |
| **$\text{P}$** | $\bigcup_{k > 0} \text{TIME}(n^k)$ | Problemes **tractables**: sabem *trobar* la resposta en temps polinòmic. | `CONNECTIVITAT`, `ACCESSIBILITAT`, `CAMÍ CURT`, `2-COLOR`, `PRIMALITAT`. |
| **$\text{EXP}$** | $\bigcup_{k > 0} \text{TIME}(2^{n^k})$ | Problemes resolubles en temps exponencial (*intractables* si $\notin \text{P}$). | `3-COLOR`, `VIATJANT`, `ATURADA FITADA`. |

> **Anècdota sobre `PRIMALITAT`:** Fins al 2002/2003 es pensava que decidir si un nombre és primer requeria temps exponencial. Quan es va demostrar que `PRIMALITAT` $\in \text{P}$ (algorisme AKS), la criptografia basada en factorització no va caure: l'algorisme diu si un nombre té divisors o no (per arguments de comptatge), però **no és constructiu** i continua sense saber trobar cap factor en temps polinòmic.

### Existeixen problemes fora de $\text{P}$ i fins i tot fora d'$\text{EXP}$?
* **Separació $\text{P} \subsetneq \text{EXP}$:** Tot algorisme polinòmic també es pot acotar per $2^n$ (per tant $\text{P} \subseteq \text{EXP}$), i a més se sap que **$\text{P} \neq \text{EXP}$** (existeixen problemes a $\text{EXP}$ que és impossible resoldre en temps polinòmic, com l'`ATURADA FITADA`: donats $P$, $e$ i $k$, decidir si el programa $P(e)$ s'atura en com a molt $k$ passos).
* **Problemes indecidibles:** Encara més enllà d'$\text{EXP}$ hi ha problemes pels quals està demostrat que **no pot existir cap algorisme** que els resolgui en temps finit. L'exemple clàssic és el **problema de l'aturada (*Halting Problem*)**: donat un programa $P$ i una entrada $e$, decidir si $P(e)$ s'acabarà aturant algun dia o entrarà en bucle infinit (si l'executes i encara no ha acabat, mai saps si s'aturarà d'aquí a 5 minuts o mai).

---

### La classe $\text{NP}$: intuïció i definició formal

Un error molt freqüent és pensar que $\text{NP}$ vol dir *«No Polinòmic»*. És fals! $\text{NP}$ ve de l'anglès ***Nondeterministic Polynomial time*** (temps polinòmic indeterminista).

Per entendre-la sense tecnicismes, pensa en la diferència entre **resoldre un problema** i **comprovar una solució**:
* **$\text{P}$:** problemes dels quals podem **trobar** la solució en temps polinòmic.
* **$\text{NP}$:** problemes dels quals, si algú ens dona una **pista o solució candidata (testimoni)**, podem **verificar** en temps polinòmic si és correcta.

Per exemple, trobar un **cicle hamiltonià** en un graf gran (visitar tots els vèrtexs una sola vegada i tornar a l'inici) sembla molt difícil. Però si un amic et passa una llista concreta de vèrtexs, comprovar que cap vèrtex es repeteix i que totes les arestes consecutives existeixen es fa en un moment!

### Definició formal via verificador i testimonis
Un problema decisional $A$ sobre entrades $E$ pertany a **$\text{NP}$** si existeixen:
1. Un conjunt $E'$ de possibles **testimonis** (o *certificats*).
2. Un polinomi $p(n)$ que acota la mida del testimoni.
3. Un algorisme determinista de temps polinòmic $\mathcal{V} : E \times E' \to \{0, 1\}$, anomenat **verificador**,

tals que per a tota entrada $x \in E$:

$$
x \in A \implies \exists y \in E' \text{ amb } |y| \le p(|x|) \text{ tal que } \mathcal{V}(x, y) = 1
$$

$$
x \notin A \implies \forall y \in E' \text{ amb } |y| \le p(|x|) \text{ tenim } \mathcal{V}(x, y) = 0
$$

> **Fixa't en dos detalls essencials d'aquesta definició:**
> 1. **L'asimetria SÍ / NO:** Per convèncer que una instància és **positiva** ($x \in A$), n'hi ha prou que existeixi **almenys un** testimoni vàlid que passi el verificador. En canvi, si la instància és **negativa** ($x \notin A$), **cap** testimoni possible (ni fent trampes!) pot enganyar el verificador.
> 2. **Per què cal la fita polinòmica $|y| \le p(|x|)$?** Si acceptéssim testimonis de mida exponencial $2^n$, el verificador trigaria temps exponencial només a *llegir* el testimoni, i es trencaria la idea de verificació ràpida.

### Definició alternativa via indeterminisme (`TRIAR`)
Equivalentment, a les transparències també es defineix $\text{NP}$ mitjançant algorismes polinòmics amb una instrucció màgica `TRIAR(x)` que es bifurca en paral·lel per a cada valor possible $y \in \{0, \dots, x\}$ com un arbre de càlcul, retornant `1` si **alguna** branca acaba retornant `1`. El valor triat per les instruccions `TRIAR` juga exactament el paper del testimoni, i el camí de comprovació és el verificador.

---

### Quatre exemples pas a pas de pertinença a $\text{NP}$

Per demostrar que un problema $X \in \text{NP}$, sempre hem de concretar **3 peces**: el testimoni $y$, la seva mida polinòmica $|y| \le p(|x|)$ i el verificador polinòmic $\mathcal{V}(x, y)$.

### 1. `COMPOSTOS` $\in \text{NP}$
$$\text{COMPOSTOS} = \{ x \in \mathbb{N} \mid \exists y \text{ amb } 1 < y < x \text{ i } y \text{ divideix } x \}$$
* **Testimoni:** Un possible divisor $y \in \mathbb{N}$ (per exemple, per a $x = 27$, el testimoni és $y = 3$).
* **Mida polinòmica:** Com que $y < x$, tenim $|y| \le |x|$ (polinomi $p(n) = n$).
* **Verificador $\mathcal{V}(x, y)$:** Comprova en temps polinòmic (divisió sencera sobre els $|x|$ bits) si $1 < y < x$ i $x \bmod y = 0$.
  * Si $x$ és compost, té algun divisor propi $y$ que retorna `1`. Si $x$ és primer, cap $y$ el divideix i sempre retorna `0`.

### 2. `3-COLOR` $\in \text{NP}$
$$\text{3-COLOR} = \{ G = (V, E) \mid G \text{ és 3-colorable} \}$$
* **Testimoni:** Una funció de coloració $c : V \to \{0, 1, 2\}$ (p. ex. *verd, groc, blau*), representable com una tupla $(c_1, \dots, c_n)$ amb $n = |V|$.
* **Mida polinòmica:** Cada color requereix $2$ bits, per tant $|c| = 2n \le 2|G|$ (lineal respecte a la mida del graf).
* **Verificador $\mathcal{V}(G, c)$:**
  ```text
  per a tota aresta {u, v} de E:
      si c(u) == c(v) llavors retornar 0
  retornar 1
  ```
  * **Cost:** Iterar per totes les arestes del graf i comparar els colors als extrems costa $\Theta(n + m) \cdot \Theta(1) = \Theta(n + m)$, que és polinòmic.
  * **Correcció:** Si $G$ és 3-colorable, existeix almenys una assignació vàlida $c$ on $\mathcal{V}(G, c) = 1$. Si $G$ no ho és (per exemple, conté un subgraf complet $K_4$ de 4 vèrtexs connectats entre si), pintis com el pintis sempre quedarà alguna aresta amb els dos extrems del mateix color, així que $\mathcal{V}$ retornarà `0` per a tot testimoni.

### 3. `PARTICIÓ` (cas concret de `SUBSET-SUM`) $\in \text{NP}$
Donat un multiconjunt de naturals $S$, volem decidir si es pot partir en dos subconjunts $A$ i $B$ amb la mateixa suma ($\sum_{a \in A} a = \sum_{b \in B} b$).
* *Exemple positiu:* $S = \{3, 7, 2, 1, 8, 5, 3, 2, 3\}$ suma $34$. Es pot partir en $A = \{3, 7, 5, 2\}$ (suma $17$) i $B = \{2, 1, 8, 3, 3\}$ (suma $17$).
* *Compte amb la trampa:* Que la suma total sigui parell **no** garanteix solució! El conjunt $S = \{4, 8, 2\}$ suma $14$ (parell), però com que tots els nombres són parells és impossible obtenir suma $7$ a cada banda.
* **Testimoni:** Una parella $(A, B)$ de multiconjunts de naturals.
* **Mida polinòmica:** $|(A, B)| = |S|$ (o $n$ bits indicant si cada element va a $A$ o a $B$), per tant lineal en $|S|$.
* **Verificador $\mathcal{V}(S, (A, B))$:**
  1. Comprova que $(A, B)$ és realment una **partició** de $S$ (no es descarta cap element ni se n'inventen de nous).
  2. Comprova que $\text{sum}(A) = \text{sum}(B)$.
  * Retorna `1` si es compleixen totes dues condicions, i `0` en cas contrari. Tot es comprova en temps lineal respecte a la mida d'entrada.

### 4. `k-CLICA` $\in \text{NP}$
$$\text{CLICA} = \{ (G, k) \mid G \text{ té un subgraf complet de } k \text{ vèrtexs} \}$$
*(Un subgraf és complet —o clica— si tots els seus vèrtexs estan connectats tots amb tots).*
* **Testimoni:** Un subconjunt de vèrtexs $S \subseteq V$ de mida $|S| = k$.
* **Mida polinòmica:** Com que $S \subseteq V$ (si $k > |V|$ no pot haver-hi solució), $|S| \le |G|$.
* **Verificador $\mathcal{V}((G, k), S)$:**
  ```text
  si |S| != k llavors retornar 0
  per a cada u de S:
      per a cada v de S:
          si u != v i {u, v} no pertany a E llavors retornar 0
  retornar 1
  ```
  * **Cost:** El doble bucle fa $k^2$ passos, i comprovar si $\{u, v\} \in E$ costa $\mathcal{O}(n)$ en llistes d'adjacència ($\mathcal{O}(1)$ en matriu), donant un cost total polinòmic $\mathcal{O}(k^2 \cdot n)$ (i com que $k \le n$, $\mathcal{O}(n^3)$).

---

### Jerarquia $\text{P} \subseteq \text{NP} \subseteq \text{EXP}$ i el problema $\text{P} \stackrel{?}{=} \text{NP}$

Com que $\text{P}$ tracta de *trobar* solucions i $\text{NP}$ de *verificar-les*, a priori no és evident com encaixa $\text{NP}$ amb $\text{P}$ i $\text{EXP}$. Aquestes dues demostracions situen $\text{NP}$ just al mig:

### Teorema 1: $\text{P} \subseteq \text{NP}$
*Intuïció:* Si ja saps resoldre el problema ràpidament tot sol, no necessites cap pista per verificar-lo.

**Demostració formal:**
Sigui $X \in \text{P}$ un problema sobre entrades $E$. Per definició de $\text{P}$, existeix un algorisme determinista $\mathcal{A} : E \to \{0, 1\}$ de temps polinòmic que el decideix ($x \in X \implies \mathcal{A}(x) = 1$, i $x \notin X \implies \mathcal{A}(x) = 0$).

Per provar que $X \in \text{NP}$, escollim:
* **Conjunt de testimonis:** $E' = \{2\}$ (un element fix qualsevol, ja que no sabem ni necessitem saber quina forma tenen les solucions d'$X$).
* **Polinomi de mida:** $p(n) = \mathcal{O}(1)$ (mida constant).
* **Verificador:** $\mathcal{V}(x, y) := \mathcal{A}(x)$ (llença $y$ a la brossa i executa directament $\mathcal{A}$ sobre $x$).

Comprovem les condicions:
1. $\mathcal{V}$ és polinòmic perquè només executa $\mathcal{A}$, que és polinòmic.
2. Si $x \in X \implies \mathcal{A}(x) = 1 \implies$ per a $y = 2 \in E'$ tenim $\mathcal{V}(x, 2) = \mathcal{A}(x) = 1$.
3. Si $x \notin X \implies \mathcal{A}(x) = 0 \implies$ per a tot $y \in E'$ tenim $\mathcal{V}(x, y) = \mathcal{A}(x) = 0$.

Per tant, $X \in \text{NP}$. $\blacksquare$

### Teorema 2: $\text{NP} \subseteq \text{EXP}$
*Intuïció:* Si una pista té mida com a molt polinòmica $p(n)$, el nombre total de possibles pistes és com a molt $2^{p(n)}$. Podem provar-les totes per força bruta!

**Demostració formal:**
Sigui $X \in \text{NP}$. Existeixen un conjunt de testimonis $E'$, un verificador polinòmic $\mathcal{V}$ de cost acotat per un polinomi $q(n)$ i un polinomi $p(n)$ tal que tot testimoni vàlid té mida $|y| \le p(|x|)$.

Construïm un algorisme determinista per resoldre $X$:
```text
donada entrada x de mida n = |x|:
    per a cada cadena binària y de longitud <= p(n):
        si V(x, y) == 1 llavors retornar 1
    retornar 0
```
Comprovem-ho:
1. **Correcció:**
   * Si $x \in X$, per definició d'$\text{NP}$ existeix algun $y \in E'$ amb $|y| \le p(n)$ tal que $\mathcal{V}(x, y) = 1$. El bucle l'acabarà trobant i retornarà `1`.
   * Si $x \notin X$, per a tot $y$ amb $|y| \le p(n)$ tenim $\mathcal{V}(x, y) = 0$. El bucle els provarà tots sense èxit i retornarà `0`.
2. **Cost exponencial:** Com que un testimoni ocupa com a molt $p(n)$ bits, hi ha $\sum_{i=0}^{p(n)} 2^i = 2^{p(n)+1} - 1 = \mathcal{O}(2^{p(n)})$ possibles candidats. Cada volta del bucle executa $\mathcal{V}(x, y)$ en temps $q(n)$. El cost total en el cas pitjor és:
   $$
   \mathcal{O}\bigl(q(n) \cdot 2^{p(n)}\bigr)
   $$
   *(per exemple, si $q(n) = n^3$ i $p(n) = n^2$, costa $n^3 \cdot 2^{n^2} \in \mathcal{O}(2^{n^k})$ per a un $k$ prou gran)*. Per tant, $X \in \text{EXP}$. $\blacksquare$

### Les 3 possibilitats per a $\text{P} \stackrel{?}{=} \text{NP}$
Sabem que $\text{P} \subseteq \text{NP} \subseteq \text{EXP}$ i que **$\text{P} \neq \text{EXP}$**. Això deixa només tres escenaris lògicament possibles:

:::pnpviz
:::

Ningú ha aconseguit demostrar si $\text{P} = \text{NP}$ o $\text{P} \neq \text{NP}$ (és un dels *Problemes del Mil·lenni* dotat amb 1 milió de dòlars). La comunitat científica treballa sota la hipòtesi **(a)**: que verificar és estrictament més fàcil que resoldre ($\text{P} \subsetneq \text{NP}$).

---

## 7.3. Reduccions polinòmiques ($\le_p$)

Una **reducció** no és res més que una **traducció entre problemes**. Imagina que necessites resoldre el problema $A$, però només tens un programa (una «caixa negra») que resol el problema $B$. Si pots traduir qualsevol entrada d'$A$ en una entrada equivalent de $B$ ràpidament, podràs fer servir el programa de $B$ per resoldre $A$.

### Definició formal i lectura del símbol $A \le_p B$
Diem que **$A$ es redueix polinòmicament a $B$** (escrit **$A \le_p B$**) si existeix un algorisme determinista $\mathcal{F} : E \to E'$ que compleix **3 condicions**:

1. **Temps polinòmic:** Calcular $\mathcal{F}(x)$ costa temps polinòmic respecte a $|x|$.
2. **Mida polinòmica:** La mida de la sortida $|\mathcal{F}(x)|$ és polinòmica respecte a $|x|$ *(no s'hi val generar una traducció de mida $2^n$!)*.
3. **Preservació de respostes:** Per a tota entrada $x \in E$:
   $$x \in A \iff \mathcal{F}(x) \in B$$

> **Com llegir el símbol $A \le_p B$ i com demostrar la doble implicació:**
> * Llegeix $A \le_p B$ com: **«$A$ és com a molt tan difícil com $B$»** (dit d'una altra manera, $B$ és *almenys tan difícil* com $A$).
> * A la pràctica, la condició $x \notin A \implies \mathcal{F}(x) \notin B$ se sol demostrar pel seu **contrarecíproc** ($P \Rightarrow Q \equiv \neg Q \Rightarrow \neg P$), que és molt més còmode:
>   * **($\implies$)** Si $x \in A \implies \mathcal{F}(x) \in B$ *(si l'original té solució, la traducció també)*.
>   * **($\Longleftarrow$)** Si $\mathcal{F}(x) \in B \implies x \in A$ *(si la traducció té solució, l'original també)*.

### Exemple d'escalfament: `PARELLS` $\le_p$ `SENARS`
* `PARELLS`: donat $x \in \mathbb{N}$, decidir si $x$ és parell.
* `SENARS`: donat $y \in \mathbb{N}$, decidir si $y$ és senar.
* **Reducció:** $\mathcal{F}(x) = x + 1$.
  * Sumar $1$ costa temps lineal en els bits de $x$ i ocupa $\le |x| + 1$ bits.
  * $x$ és parell $\iff x + 1$ és senar. Per tant, `PARELLS` $\le_p$ `SENARS`.

### Exemple complet: `MOTXILLA` $\le_p$ `INEQUACIONS LINEALS 0-1` (`0-1 ILP`)
* **`MOTXILLA`:** Donada una capacitat $C$, un valor mínim $V$, i $n$ objectes amb pesos $p_1, \dots, p_n$ i valors $v_1, \dots, v_n$, existeix una selecció $S \subseteq \{1, \dots, n\}$ tal que $\sum_{i \in S} p_i \le C$ i $\sum_{i \in S} v_i \ge V$?
* **`INEQUACIONS LINEALS 0-1` (`0-1 ILP`):** Donats una matriu $A$ de $m \times n$ enters i un vector $b$ de $m$ enters, existeix un vector binari $x \in \{0, 1\}^n$ tal que $Ax \ge b$?
  *(Per exemple: $2x + 3y - 2z \ge 4$, $x + 2z \ge 1$, $x + y + z \ge 1$ té solució binària $x=1, y=1, z=0$).*

### Com fem la traducció?
Considerem un exemple concret de `MOTXILLA` amb $C = 10$, $V = 7$ i $n = 4$ objectes:

| Objecte $i$ | $1$ | $2$ | $3$ | $4$ |
| :--- | :---: | :---: | :---: | :---: |
| **Pes $p_i$** | $8$ | $4$ | $5$ | $3$ |
| **Valor $v_i$** | $3$ | $6$ | $2$ | $5$ |

Creem una variable binària $x_i \in \{0, 1\}$ per a cada objecte amb la intuïció **$x_i = 1 \iff$ agafo l'objecte $i$**. Les dues condicions de la motxilla s'escriuen:
* Pes total $\le 10$: $8x_1 + 4x_2 + 5x_3 + 3x_4 \le 10$. Com que `0-1 ILP` exigeix desigualtats $\ge$, multipliquem per $-1$:
  $$-8x_1 - 4x_2 - 5x_3 - 3x_4 \ge -10$$
* Valor total $\ge 7$:
  $$3x_1 + 6x_2 + 2x_3 + 5x_4 \ge 7$$

En general, per a qualsevol entrada de `MOTXILLA`, $\mathcal{F}$ genera les dues inequacions $\sum_{i=1}^n (-p_i)x_i \ge -C$ i $\sum_{i=1}^n v_i x_i \ge V$:
1. **Temps i mida polinòmica:** Només copiem els $2n + 2$ coeficients fent una passada lineal.
2. **($\implies$)** Si la motxilla té una selecció vàlida $S$ (ex. $S = \{2, 3\}$, pes $4 + 5 = 9 \le 10$ i valor $6 + 2 = 8 \ge 7$), posem $x_i = 1$ si $i \in S$ i $0$ altrament ($x = (0, 1, 1, 0)$), que satisfà automàticament les dues inequacions.
3. **($\Longleftarrow$)** Si el sistema té una solució binària $x \in \{0, 1\}^n$ (ex. $x = (0, 1, 0, 1)$), escollim $S = \{i \mid x_i = 1\} = \{2, 4\}$ (pes $4 + 3 = 7 \le 10$ i valor $6 + 5 = 11 \ge 7$), que és una selecció vàlida per a la motxilla.

---

### Propietats fonamentals de les reduccions

1. **Reflexivitat:** $A \le_p A$ (mitjançant la funció identitat $\mathcal{F}(x) = x$).
2. **Transitivitat:** Si $A \le_p B$ via $\mathcal{F}$ i $B \le_p C$ via $\mathcal{G}$, llavors $A \le_p C$ component totes dues traduccions ($\mathcal{G} \circ \mathcal{F}$).
3. **Tancament de $\text{P}$ per reduccions:** Si $A \le_p B$ i $B \in \text{P}$, aleshores **$A \in \text{P}$**.
   *(Contrapositiu molt útil: si $A \notin \text{P}$ i $A \le_p B$, llavors $B \notin \text{P}$).*

### Demostració del tancament de $\text{P}$
Suposem que $A \le_p B$ via una reducció $\mathcal{F}$ de cost polinòmic $p(n)$ i que $B$ es resol amb un algorisme polinòmic $\mathcal{B}$ de cost $q(m)$. Per resoldre $A$ sobre una entrada $x$ de mida $n = |x|$:
1. Calculem $x' = \mathcal{F}(x)$ en temps $p(n)$. Per definició de reducció, $|x'| \le r(n)$ per algun polinomi $r(n)$.
2. Executem $\mathcal{B}(x')$ en temps $q(|x'|) \le q(r(n))$ i en retornem el resultat.
* **Correcció:** $x \in A \iff \mathcal{F}(x) \in B \iff \mathcal{B}(\mathcal{F}(x)) = 1$.
* **Temps total:** $p(n) + q(r(n))$. Com que la suma i la composició de polinomis sempre dona un polinomi, el nou algorisme per a $A$ és polinòmic $\implies A \in \text{P}$. $\blacksquare$

---

## 7.4. Teoria de la $\text{NP}$-completesa

Al llibre clàssic de Garey i Johnson hi ha tres vinyetes famoses d'un enginyer que no troba un algorisme eficient per al problema que li demana el cap:
1. *«No trobo cap algorisme eficient, dec ser massa curt.»*
2. *«No trobo cap algorisme eficient perquè és impossible!»* (però això sovint no sabem demostrar-ho, perquè implicaria provar $\text{P} \neq \text{NP}$).
3. *«No trobo cap algorisme eficient, però **tots aquests científics famosos tampoc**!»*

Aquesta tercera opció és exactament la **teoria de la $\text{NP}$-completesa**: demostrar que un problema és almenys tan difícil com *tots* els problemes de $\text{NP}$ junts.

### Definicions: $\text{NP}$-difícil vs. $\text{NP}$-complet
* **$\text{NP}$-difícil (*NP-hard*):** Un problema $A$ és $\text{NP}$-difícil si tot problema de $\text{NP}$ s'hi redueix en temps polinòmic:
  $$\forall B \in \text{NP},\quad B \le_p A$$
  *(Nota: $A$ **no** cal que pertanyi a $\text{NP}$; de fet, problemes indecidibles com el Halting Problem són $\text{NP}$-difícils).*
* **$\text{NP}$-complet ($\text{NP-C}$):** Un problema $A$ és $\text{NP}$-complet si compleix les dues condicions:
  1. **$A \in \text{NP}$**
  2. **$A$ és $\text{NP}$-difícil**

  Els problemes $\text{NP}$-complets són els problemes **més difícils de dins de $\text{NP}$**.

### Proposició clau: tots cauen junts
> **Proposició:** Sigui $A$ un problema $\text{NP}$-complet. Llavors:
> $$\text{P} = \text{NP} \iff A \in \text{P}$$

**Demostració:**
* **($\implies$):** Assumim $\text{P} = \text{NP}$. Com que $A$ és $\text{NP}$-complet, en particular $A \in \text{NP}$. Per tant $A \in \text{P}$.
* **($\Longleftarrow$):** Assumim $A \in \text{P}$. Ja sabem que $\text{P} \subseteq \text{NP}$, així que només cal demostrar $\text{NP} \subseteq \text{P}$. Prenem un problema qualsevol $X \in \text{NP}$. Com que $A$ és $\text{NP}$-complet, és $\text{NP}$-difícil, i per definició $X \le_p A$. Com que $A \in \text{P}$, pel tancament de $\text{P}$ per reduccions tenim $X \in \text{P}$. $\blacksquare$

**Corol·lari:** Si existeix *un sol* problema $\text{NP}$-complet $A \in \text{P}$, llavors $\text{P} = \text{NP}$ i **tot** problema $\text{NP}$-complet $B$ passa automàticament a ser a $\text{P}$ (o tots són polinòmics, o cap ho és).

---

### El primer problema $\text{NP}$-complet: Teorema de Cook-Levin (1971)

Per usar reduccions necessitem un primer problema $\text{NP}$-complet demostrat «a pèl». Aquest paper el fa la satisfactibilitat de fórmules booleanes:
* Una **fórmula booleana** combina variables booleanes amb $\lor$ (OR), $\land$ (AND) i $\neg$ (NOT).
* Un **literal** és una variable afirmada ($x$) o negada ($\neg x$). Una **clàusula** és una disjunció de literals ($x \lor \neg y \lor z$).
* Una fórmula està en **Forma Normal Conjuntiva (CNF)** si és una conjunció ($\land$) de clàusules. Exemple:
  $$F(x, y, z) = (x \lor \neg y \lor z) \land (\neg x \lor \neg z)$$
* Una fórmula és **satisfactible** si existeix una assignació de valors `0`/`1` a les variables que fa la fórmula certa (aquí, $x=1, y=0, z=0$).

Definim `SAT` (fórmules booleanes satisfactibles) i `CNF-SAT` (fórmules en CNF satisfactibles).

> **Teorema de Cook-Levin (1971):** `SAT` i `CNF-SAT` són **$\text{NP}$-complets**.

**Idea de la demostració per a `CNF-SAT`:**
1. **`CNF-SAT` $\in \text{NP}$:** El testimoni és l'assignació $\alpha$ de $n$ bits (un bit per variable, per tant $|\alpha| = n \le |F|$). El verificador substitueix els valors de $\alpha$ i avalua cada clàusula i la conjunció final en temps polinòmic.
2. **`CNF-SAT` és $\text{NP}$-difícil:** La idea central és que qualsevol algorisme polinòmic sobre bits (en concret, el verificador $\mathcal{V}_x(y)$ d'un problema qualsevol $A \in \text{NP}$ amb entrada $x$ fixada) es pot simular amb un circuit lògic de portes AND, OR i NOT de mida polinòmica, que es tradueix en una fórmula $F_{\mathcal{V}_x}(y)$ en CNF satisfactible $\iff \exists y\ \mathcal{V}(x, y) = 1 \iff x \in A$.

---

### Com demostrar que un problema és $\text{NP}$-complet a la pràctica

La definició formal d'$\text{NP}$-difícil ens obligaria a construir infinites reduccions (des de cada problema de $\text{NP}$ cap al nostre). Aquesta proposició ens evita haver-ho de fer:

> **Caracterització pràctica:** Un problema $A$ és $\text{NP}$-difícil $\iff$ existeix **un** problema $Y$ ja conegut com a $\text{NP}$-difícil tal que **$Y \le_p A$**.

**Demostració:**
* **($\implies$):** Si $A$ és $\text{NP}$-difícil, tot problema d'$\text{NP}$ s'hi redueix. Escollim $Y = \text{SAT}$ (que per Cook-Levin és $\text{NP}$-complet, per tant $Y \in \text{NP}$ i $Y \in \text{NP-difícil}$). Com que $Y \in \text{NP}$, tenim directament $Y \le_p A$.
* **($\Longleftarrow$):** Suposem que tenim un $Y$ $\text{NP}$-difícil amb $Y \le_p A$. Prenem qualsevol $X \in \text{NP}$: com que $Y$ és $\text{NP}$-difícil, tenim $X \le_p Y$; i per transitivitat amb $Y \le_p A$, obtenim $X \le_p A$. Per tant $A$ és $\text{NP}$-difícil. $\blacksquare$

### Recepta per demostrar que $B$ és $\text{NP}$-complet
1. **Provar $B \in \text{NP}$:** definir testimoni, justificar mida polinòmica i descriure un verificador de cost polinòmic.
2. **Provar que $B$ és $\text{NP}$-difícil:** triar un problema $A \in \text{NP-C}$ ja conegut i construir una reducció polinòmica **$A \le_p B$** (cost i mida polinòmics + $\implies$ i $\Longleftarrow$).

> **Atenció al sentit de la fletxa $\le_p$!**
> * Per demostrar que $X$ és **fàcil** ($\in \text{P}$): redueix **cap a un de fàcil** ($X \le_p \text{Fàcil}$).
> * Per demostrar que $X$ és **difícil** ($\text{NP}$-difícil): redueix **des d'un de difícil** ($\text{Difícil} \le_p X$). Reduir $X \le_p \text{Difícil}$ només prova que $X$ no és *més* difícil que ell, però no prova que $X$ sigui difícil!

---

## 7.5. Frontera $\text{P}$ vs. $\text{NP-C}$ i reduccions clàssiques

Sovint, un problema $\text{NP}$-complet té casos particulars restringits que sí que són a $\text{P}$. Vegem els problemes canònics del curs i **per què** cauen a una banda o a l'altra:

| Problema | Pregunta decisional | Testimoni ($\in \text{NP}$) | Classe |
| :--- | :--- | :--- | :---: |
| **`1-SAT`** | Fórmula CNF amb $1$ literal per clàusula: és satisfactible? | Assignació booleana | **$\text{P}$** |
| **`2-SAT`** | Fórmula CNF amb $\le 2$ literals per clàusula: és satisfactible? | Assignació booleana | **$\text{P}$** |
| **`3-SAT`** | Fórmula CNF amb $\le 3$ literals per clàusula: és satisfactible? | Assignació booleana | **$\text{NP-C}$** |
| **`CLICA`** | El graf $G$ té un subgraf complet de $k$ vèrtexs? | Conjunt $C \subseteq V$ de mida $k$ | **$\text{NP-C}$** |
| **`SI`** | El graf $G$ té $k$ vèrtexs no adjacents dos a dos (independent)? | Conjunt $H \subseteq V$ de mida $k$ | **$\text{NP-C}$** |
| **`RV`** | El graf $G$ té $k$ vèrtexs que toquen totes les arestes (recobriment)? | Conjunt $R \subseteq V$ de mida $k$ | **$\text{NP-C}$** |
| **`k-COLOR`** ($k \le 2$) | Es pot pintar $G$ amb $\le k$ colors sense adjacents iguals? | Assignació de colors | **$\text{P}$** |
| **`k-COLOR`** ($k \ge 3$) | Es pot pintar $G$ amb $\le k$ colors sense adjacents iguals? | Assignació de colors | **$\text{NP-C}$** |

---

### 1. La família `k-SAT`: per què $2$ és fàcil i $3$ explota

* **`1-SAT` $\in \text{P}$:** Cada clàusula força el valor d'una variable. La fórmula és satisfactible $\iff$ no apareixen alhora $x$ i $\neg x$ (comprovable en temps lineal).
* **`2-SAT` $\in \text{P}$:** Tota clàusula d'1 o 2 literals equival a dues implicacions lògiques:
  $$(a \lor b) \equiv (\neg a \implies b) \land (\neg b \implies a), \qquad (a) \equiv (\neg a \implies a)$$
  Construïm un **graf dirigit** amb vèrtexs $x$ i $\neg x$ per a cada variable i un arc $u \to v$ per cada implicació $u \implies v$.
  * *Lema:* La fórmula és insatisfactible $\iff$ existeix alguna variable $x$ amb camí dirigit de $x$ a $\neg x$ **i** de $\neg x$ a $x$ (si $x=1$ força $\neg x=1$ i viceversa, hi ha contradicció inevitable). Això es comprova en temps polinòmic cercant camins (BFS/DFS o components fortament connexes).

* **`CNF-SAT` $\le_p$ `3-SAT` (`3-SAT` $\in \text{NP-C}$):**
  Les clàusules de mida $\le 3$ ja són vàlides. Per partir una clàusula llarga amb $k > 3$ literals, com $(a_1 \lor a_2 \lor a_3 \lor a_4 \lor a_5)$, introduïm variables auxiliars noves $z_2, \dots, z_{k-2}$ que fan de «pont»:
  $$(a_1 \lor a_2 \lor z_2) \land (\neg z_2 \lor a_3 \lor z_3) \land (\neg z_3 \lor a_4 \lor a_5)$$
  * *Per què funciona?* Si tots els $a_i$ fossin falsos, la 1a clàusula obligaria $z_2 = 1$, la 2a obligaria $z_3 = 1$, i la darrera quedaria $(\neg 1 \lor 0 \lor 0) = 0$ (insatisfactible!). En canvi, si algun $a_i$ és cert (ex. $a_3 = 1$), podem posar $z_2 = 1$ i $z_3 = 0$ perquè totes les noves clàusules siguin certes. En general:
  $$(a_1 \lor a_2 \lor z_2) \land (\neg z_2 \lor a_3 \lor z_3) \land \dots \land (\neg z_{k-2} \lor a_{k-1} \lor a_k)$$

---

### 2. Reduccions sobre grafs: `CLICA`, `SI` i `RV`

### `CNF-SAT` $\le_p$ `CLICA`
* **Intuïció:** Una fórmula en CNF amb $m$ clàusules $C_1, \dots, C_m$ és satisfactible si i només si podem **triar un literal de cada clàusula** de manera que tots els literals triats puguin ser certs alhora (cap contradicció del tipus $x$ i $\neg x$).
* **Construcció de $\mathcal{R}(F) = (G, m)$:**
  * **Vèrtexs $V$:** Un vèrtex $(l_i, j)$ per cada ocurrència d'un literal $l_i$ dins de la clàusula $C_j$.
  * **Arestes $E$:** Connectem $(l_i, j)$ amb $(l_k, j')$ si i només si:
    1. Són de **clàusules diferents** ($j \neq j'$), i
    2. Són **compatibles** ($\neg l_i \neq l_k$, és a dir, l'un no és la negació de l'altre).
* **Equivalència $F \in \text{CNF-SAT} \iff (G, m) \in \text{CLICA}$:**
  * **($\implies$):** Si $\alpha$ satisfà $F$, en cada una de les $m$ clàusules hi ha almenys un literal cert sota $\alpha$. Com que tots són certs alhora, no poden ser contradictoris entre si i pertanyen a clàusules diferents: per tant, tenen totes les arestes entre ells i formen una clica de mida $m$.
  * **($\Longleftarrow$):** Si $G$ té una clica de mida $m$, com que no hi ha arestes dins d'una mateixa clàusula, els $m$ vèrtexs han d'estar un a cada clàusula $C_1, \dots, C_m$. Com que estan tots connectats, no n'hi ha cap parella contradictòria, així que podem fer certs tots aquests $m$ literals alhora i satisfer $F$.

### `CLICA` $\le_p$ `SI` (Subconjunt Independent)
Un conjunt de vèrtexs té **totes** les arestes entre si en $G$ $\iff$ no té **cap** aresta entre si en el graf complementari $\overline{G}$ (mateixos vèrtexs, invertint arestes per no-arestes).
* **Reducció:** $\mathcal{F}(G, k) = (\overline{G}, k)$.

### `SI` $\le_p$ `RV` (Recobriment de Vèrtexs)
* **Intuïció:** Un conjunt $H \subseteq V$ és independent $\iff$ cap aresta té els dos extrems dins de $H$ $\iff$ tota aresta té com a mínim un extrem fora de $H$ (a $V \setminus H$) $\iff$ $V \setminus H$ és un recobriment de vèrtexs!
* **Reducció:** Donat $(G, k)$ amb $n = |V|$, retornem $\mathcal{F}(G, k) = (G, n - k)$.
  * $G$ té un subconjunt independent $H$ de mida $k$ $\iff$ $G$ té un recobriment $V \setminus H$ de mida $n - k$.

---

### 3. Reduccions de coloració: `k-COLOR`

* **`1-COLOR` i `2-COLOR` $\in \text{P}$:** Un graf és 1-colorable $\iff$ no té cap aresta ($E = \emptyset$). És 2-colorable $\iff$ és bipartit (sense cicles senars), comprovable amb un BFS/DFS en $\Theta(n + m)$.

* **`CNF-SAT` $\le_p$ `3-COLOR`:**
  Donada una fórmula $F$ en CNF, volem construir un graf $G$ amb 3 colors que interpretarem com **Groc = Cert**, **Vermell = Fals** i **Blau = Base/Auxiliar**:
  1. **Triangle paleta (`V`, `G`, `B`):** Connectem 3 vèrtexs especials en triangle. En qualsevol 3-coloració tenen colors diferents; sense pèrdua de generalitat els anomenem *Vermell* (`V`), *Groc* (`G`) i *Blau* (`B`).
  2. **Peces de variables (gadgets):** Per a cada variable $x$, creem un vèrtex $x$ i un vèrtex $\overline{x}$, els connectem entre si i tots dos amb `B` (un triangle). Això força que un tingui color `G` (*cert*) i l'altre `V` (*fals*).
  3. **Peces de clàusules:** Per a cada clàusula $(l_1 \lor l_2 \lor \dots \lor l_m)$, s'afegeix una petita xarxa de vèrtexs auxiliars connectats a `G` (i a `V` a l'extrem final si $m$ és senar) amb aquesta propietat clau:
     * Si **tots** els literals $l_i$ tenen color `V` (*fals*), els colors disponibles es van bloquejant al llarg de la cadena i l'últim vèrtex queda sense cap color possible.
     * Si **almenys un** literal té color `G` (*cert*), el bloqueig es trenca i es pot estendre una 3-coloració vàlida.

  Per tant, $F$ és satisfactible $\iff G$ és 3-colorable.

* **`3-COLOR` $\le_p$ `k-COLOR` ($k > 3$):**
  Donat un graf $G$, afegim $k - 3$ vèrtexs nous formant un subgraf complet $K_{k-3}$, i connectem cada un d'aquests $k - 3$ vèrtexs amb **tots** els vèrtexs de $G$.
  * Els $k - 3$ vèrtexs nous han de rebre $k - 3$ colors diferents entre si i diferents dels usats a $G$, deixant exactament $3$ colors lliures per pintar $G$. Per tant, $G \in \text{3-COLOR} \iff G' \in \text{k-COLOR}$.

---

### Arbre resum de reduccions del tema

:::reductiontreeviz
:::

> **Idea final per a l'examen:** Que un problema general sigui $\text{NP}$-complet (com `CNF-SAT` o `3-COLOR`) **no** impedeix que variants amb restriccions fortes siguin a $\text{P}$ (com `2-SAT` o `2-COLOR`, o graf amb components de mida acotada per una constant). Quan demostris NP-completesa, assegura't sempre de donar els 3 passos d'$\text{NP}$ i reduir **des del problema NP-complet conegut cap al problema nou** ($A_{\text{NP-C}} \le_p B$).
