---
title: "Topic 7: Complexity"
description: "Decision problems and input size, complexity classes P, NP, and EXP, polynomial reductions, NP-completeness theory (Cook-Levin), and classic NP-complete problems."
readTime: "20 min"
order: 8
draft: false
isNew: true
---

So far, in **algorithm analysis** (Topic 1) we asked how many resources a *specific algorithm* needs to solve a problem. **Complexity theory** shifts perspective: it no longer looks at an isolated algorithm, but at **all possible algorithms** that solve the same **problem**.

The goal of this topic is to classify problems according to their intrinsic difficulty and understand how we can justify that a problem probably admits no efficient solution.

---

## 7.1. Decision Problems and Input Size

To compare problems with mathematical rigor, we first simplify the setting: we work only with **decision problems**, i.e., questions whose answer is strictly **YES (`1`)** or **NO (`0`)**.

Formally, given a set of valid inputs (or **instances**) $E$ and a property $T(x)$, we identify problem $A$ with the **set of all its positive inputs**:

$$
A = \{ x \in E \mid T(x) \} \qquad \text{(negative inputs: } E \setminus A\text{)}
$$

We must clearly distinguish **three levels of abstraction**:
1. **Inputs (instances):** the concrete objects (a graph, an integer, a Boolean formula).
2. **Problems:** sets of positive inputs (e.g., `3-COLOR` is the set of all graphs that can be colored with 3 colors).
3. **Complexity classes:** sets of problems that share the same resource bound (e.g., $\text{P}$, $\text{NP}$, $\text{EXP}$).

### Why Are Decision Problems Enough?
Many real problems are **optimization** (*"what is the shortest path?"*) or **search** (*"find a solution"*) problems. Asking only YES/NO might seem like losing information, but we can almost always convert them into **equivalent** decision problems by adding a bound or fixing partial decisions:

| Original Problem | Equivalent Decision Version |
| :--- | :--- |
| **Shortest path** between $u$ and $v$ | Does there exist a path from $u$ to $v$ of length $\le k$? *(trying $k = 0, 1, 2, \dots$ or using binary search finds the minimum)*. |
| **Traveling Salesperson (TSP)** | Does there exist a tour through all $n$ cities returning to the origin with total cost $\le k$? |
| **0/1 Knapsack** | Does there exist a selection of items with total weight $\le C$ and total value $\ge V$? |

### The $n$-Queens Example: A Useless Version vs. a Useful Version
Suppose we want to place $n$ queens on an $n \times n$ board so that none threaten another:
* **1st decision version (too simple):** *Given $n$, does any valid configuration exist?* It is known that the answer is **NO** only for $n = 2, 3$ and **YES** for all other $n$. This is decided in $\Theta(1)$ by checking $n$, but it does not help us **place** the queens at all.
* **2nd decision version (equivalent to the search problem):** *Given $n$ and $k \le n$ prefixed columns $r_1, \dots, r_k$, can the board be completed by placing the queen of row $i$ in column $r_i$ for all $i \le k$?*
  If we have an **oracle** (a black box) that answers this decision version, we can build the entire solution row by row:
  1. For row $1$, we ask successively whether a solution exists with $r_1 = 1$, $r_1 = 2$, etc. When it answers **YES** (at most $n$ queries), we fix $r_1$.
  2. With $r_1$ fixed, we do the same to find $r_2$ (at most $n - 1$ available columns), and so on until row $n$.
  
  In total we make at most $n + (n - 1) + \dots + 1 = \frac{n(n + 1)}{2} = \Theta(n^2)$ queries. If the oracle is polynomial, reconstructing the full solution is too!

### The Size Function $|x|$ and the Large Numbers Trap
An algorithm's complexity is **not** measured with respect to the numerical value of the input, but with respect to **its size $|x|$**: the number of bits or symbols needed to encode it on a computer.

For a natural number $x \ge 1$ encoded in binary:

$$
|x| = \lfloor \log_2 x \rfloor + 1
$$

For example, representing the number $x = 1024 = 2^{10}$ takes $|1024| = \lfloor \log_2 1024 \rfloor + 1 = 11$ bits.

> **Watch out! Why checking all divisors of $x$ is exponential:**
> A naive algorithm to decide whether $x$ is composite tests every candidate $y = 2, 3, \dots, x - 1$ and checks if $y$ divides $x$. It performs $\mathcal{O}(x)$ iterations, which at first glance looks "linear". However, the input has size $n = |x| \approx \log_2 x$, i.e., $x \approx 2^n$. Therefore, the actual cost in terms of input size is $\mathcal{O}(2^n)$: **exponential**.

---

## 7.2. The Classes $\text{P}$, $\text{NP}$, and $\text{EXP}$

We say that a deterministic algorithm $\mathcal{A} : E \to \{0, 1\}$ **decides** a problem $A$ if it returns `1` for every positive input ($x \in A$) and `0` for every negative input ($x \notin A$). If its worst-case cost is $\mathcal{O}(t(|x|))$, we say that **$A \in \text{TIME}(t)$**.

As we saw in Topic 1 (Garey and Johnson tables), a polynomial algorithm ($n, n^2, n^5$) remains viable as $n$ grows or hardware improves, whereas an exponential one ($2^n, 3^n$) explodes rapidly to take years or centuries for sizes $n = 40$ or $50$. That is why we group time functions into two major classes:

| Class | Formal Definition | Intuitive Meaning | Known Examples |
| :--- | :--- | :--- | :--- |
| **$\text{P}$** | $\bigcup_{k > 0} \text{TIME}(n^k)$ | **Tractable** problems: we know how to *find* the answer in polynomial time. | `CONNECTIVITY`, `REACHABILITY`, `SHORTEST PATH`, `2-COLOR`, `PRIMALITY`. |
| **$\text{EXP}$** | $\bigcup_{k > 0} \text{TIME}(2^{n^k})$ | Problems solvable in exponential time (*intractable* if $\notin \text{P}$). | `3-COLOR`, `TSP`, `BOUNDED HALTING`. |

> **Anecdote about `PRIMALITY`:** Until 2002/2003 it was thought that deciding whether a number is prime required exponential time. When it was proven that `PRIMALITY` $\in \text{P}$ (AKS algorithm), factorization-based cryptography did not collapse: the algorithm tells whether a number has divisors or not (via counting arguments), but it is **non-constructive** and still cannot find any factor in polynomial time.

### Do Problems Exist Outside $\text{P}$ and Even Outside $\text{EXP}$?
* **Separation $\text{P} \subsetneq \text{EXP}$:** Every polynomial algorithm can also be bounded by $2^n$ (so $\text{P} \subseteq \text{EXP}$), and moreover it is known that **$\text{P} \neq \text{EXP}$** (there exist problems in $\text{EXP}$ that are impossible to solve in polynomial time, such as `BOUNDED HALTING`: given $P$, $e$, and $k$, decide whether program $P(e)$ halts in at most $k$ steps).
* **Undecidable problems:** Even beyond $\text{EXP}$ there are problems for which it is proven that **no algorithm can exist** to solve them in finite time. The classic example is the **Halting Problem**: given a program $P$ and an input $e$, decide whether $P(e)$ will eventually halt or enter an infinite loop (if you run it and it hasn't finished yet, you never know whether it will stop in 5 minutes or never).

---

### The Class $\text{NP}$: Intuition and Formal Definition

A very common mistake is thinking $\text{NP}$ stands for *"Not Polynomial"*. That is false! $\text{NP}$ comes from ***Nondeterministic Polynomial time***.

To understand it without technicalities, think of the difference between **solving a problem** and **checking a solution**:
* **$\text{P}$:** problems for which we can **find** the solution in polynomial time.
* **$\text{NP}$:** problems for which, if someone gives us a **hint or candidate solution (witness)**, we can **verify** in polynomial time whether it is correct.

For example, finding a **Hamiltonian cycle** in a large graph (visiting every vertex once and returning to the start) seems very hard. But if a friend hands you a concrete list of vertices, checking that no vertex repeats and that all consecutive edges exist takes no time!

### Formal Definition via Verifier and Witnesses
A decision problem $A$ over inputs $E$ belongs to **$\text{NP}$** if there exist:
1. A set $E'$ of possible **witnesses** (or *certificates*).
2. A polynomial $p(n)$ bounding the size of the witness.
3. A deterministic polynomial-time algorithm $\mathcal{V} : E \times E' \to \{0, 1\}$, called a **verifier**,

such that for every input $x \in E$:

$$
x \in A \implies \exists y \in E' \text{ with } |y| \le p(|x|) \text{ such that } \mathcal{V}(x, y) = 1
$$

$$
x \notin A \implies \forall y \in E' \text{ with } |y| \le p(|x|) \text{ we have } \mathcal{V}(x, y) = 0
$$

> **Notice two essential details of this definition:**
> 1. **The YES / NO asymmetry:** To convince someone that an instance is **positive** ($x \in A$), it suffices that there exists **at least one** valid witness passing the verifier. By contrast, if the instance is **negative** ($x \notin A$), **no** possible witness (not even by cheating!) can fool the verifier.
> 2. **Why is the polynomial bound $|y| \le p(|x|)$ needed?** If we accepted witnesses of exponential size $2^n$, the verifier would take exponential time just to *read* the witness, breaking the idea of fast verification.

### Alternative Definition via Nondeterminism (`CHOOSE`)
Equivalently, the lecture slides also define $\text{NP}$ using polynomial algorithms with a magic instruction `CHOOSE(x)` that branches in parallel for each possible value $y \in \{0, \dots, x\}$ like a computation tree, returning `1` if **some** branch ends up returning `1`. The value chosen by the `CHOOSE` instructions plays the exact role of the witness, and the checking path is the verifier.

---

### Four Step-by-Step Examples of Membership in $\text{NP}$

To prove that a problem $X \in \text{NP}$, we must always specify **3 pieces**: the witness $y$, its polynomial size $|y| \le p(|x|)$, and the polynomial verifier $\mathcal{V}(x, y)$.

### 1. `COMPOSITES` $\in \text{NP}$
$$\text{COMPOSITES} = \{ x \in \mathbb{N} \mid \exists y \text{ with } 1 < y < x \text{ and } y \text{ divides } x \}$$
* **Witness:** A possible divisor $y \in \mathbb{N}$ (for example, for $x = 27$, the witness is $y = 3$).
* **Polynomial size:** Since $y < x$, we have $|y| \le |x|$ (polynomial $p(n) = n$).
* **Verifier $\mathcal{V}(x, y)$:** Checks in polynomial time (integer division over the $|x|$ bits) whether $1 < y < x$ and $x \bmod y = 0$.
  * If $x$ is composite, it has some proper divisor $y$ returning `1`. If $x$ is prime, no $y$ divides it and it always returns `0`.

### 2. `3-COLOR` $\in \text{NP}$
$$\text{3-COLOR} = \{ G = (V, E) \mid G \text{ is 3-colorable} \}$$
* **Witness:** A coloring function $c : V \to \{0, 1, 2\}$ (e.g., *green, yellow, blue*), representable as a tuple $(c_1, \dots, c_n)$ with $n = |V|$.
* **Polynomial size:** Each color requires $2$ bits, so $|c| = 2n \le 2|G|$ (linear in the size of the graph).
* **Verifier $\mathcal{V}(G, c)$:**
  ```text
  for every edge {u, v} in E:
      if c(u) == c(v) then return 0
  return 1
  ```
  * **Cost:** Iterating over all edges of the graph and comparing the endpoint colors costs $\Theta(n + m) \cdot \Theta(1) = \Theta(n + m)$, which is polynomial.
  * **Correctness:** If $G$ is 3-colorable, at least one valid assignment $c$ exists where $\mathcal{V}(G, c) = 1$. If $G$ is not (for example, it contains a complete subgraph $K_4$ of 4 mutually connected vertices), no matter how you color it there will always be an edge with both endpoints of the same color, so $\mathcal{V}$ returns `0` for every witness.

### 3. `PARTITION` (special case of `SUBSET-SUM`) $\in \text{NP}$
Given a multiset of natural numbers $S$, we want to decide whether it can be partitioned into two subsets $A$ and $B$ with the same sum ($\sum_{a \in A} a = \sum_{b \in B} b$).
* *Positive example:* $S = \{3, 7, 2, 1, 8, 5, 3, 2, 3\}$ sums to $34$. It can be partitioned into $A = \{3, 7, 5, 2\}$ (sum $17$) and $B = \{2, 1, 8, 3, 3\}$ (sum $17$).
* *Watch out for the trap:* Having an even total sum does **not** guarantee a solution! The set $S = \{4, 8, 2\}$ sums to $14$ (even), but since all numbers are even it is impossible to obtain sum $7$ on each side.
* **Witness:** A pair $(A, B)$ of multisets of natural numbers.
* **Polynomial size:** $|(A, B)| = |S|$ (or $n$ bits indicating whether each element goes to $A$ or $B$), hence linear in $|S|$.
* **Verifier $\mathcal{V}(S, (A, B))$:**
  1. Checks that $(A, B)$ is truly a **partition** of $S$ (no element is discarded or invented).
  2. Checks that $\text{sum}(A) = \text{sum}(B)$.
  * Returns `1` if both conditions hold, and `0` otherwise. Everything is checked in linear time with respect to the input size.

### 4. `k-CLIQUE` $\in \text{NP}$
$$\text{CLIQUE} = \{ (G, k) \mid G \text{ has a complete subgraph of } k \text{ vertices} \}$$
*(A subgraph is complete —or a clique— if all its vertices are pairwise connected).*
* **Witness:** A subset of vertices $S \subseteq V$ of size $|S| = k$.
* **Polynomial size:** Since $S \subseteq V$ (if $k > |V|$ no solution can exist), $|S| \le |G|$.
* **Verifier $\mathcal{V}((G, k), S)$:**
  ```text
  if |S| != k then return 0
  for each u in S:
      for each v in S:
          if u != v and {u, v} not in E then return 0
  return 1
  ```
  * **Cost:** The double loop takes $k^2$ steps, and checking whether $\{u, v\} \in E$ costs $\mathcal{O}(n)$ in adjacency lists ($\mathcal{O}(1)$ in a matrix), giving a total polynomial cost $\mathcal{O}(k^2 \cdot n)$ (and since $k \le n$, $\mathcal{O}(n^3)$).

---

### Hierarchy $\text{P} \subseteq \text{NP} \subseteq \text{EXP}$ and the $\text{P} \stackrel{?}{=} \text{NP}$ Problem

Since $\text{P}$ is about *finding* solutions and $\text{NP}$ is about *verifying* them, a priori it is not obvious how $\text{NP}$ fits with $\text{P}$ and $\text{EXP}$. These two proofs place $\text{NP}$ right in the middle:

### Theorem 1: $\text{P} \subseteq \text{NP}$
*Intuition:* If you already know how to solve the problem quickly on your own, you don't need any hint to verify it.

**Formal proof:**
Let $X \in \text{P}$ be a problem over inputs $E$. By definition of $\text{P}$, there exists a polynomial-time deterministic algorithm $\mathcal{A} : E \to \{0, 1\}$ that decides it ($x \in X \implies \mathcal{A}(x) = 1$, and $x \notin X \implies \mathcal{A}(x) = 0$).

To prove $X \in \text{NP}$, we choose:
* **Witness set:** $E' = \{2\}$ (any fixed element, since we neither know nor need to know the form of solutions to $X$).
* **Size polynomial:** $p(n) = \mathcal{O}(1)$ (constant size).
* **Verifier:** $\mathcal{V}(x, y) := \mathcal{A}(x)$ (ignores $y$ and runs $\mathcal{A}$ directly on $x$).

We check the conditions:
1. $\mathcal{V}$ is polynomial because it only runs $\mathcal{A}$, which is polynomial.
2. If $x \in X \implies \mathcal{A}(x) = 1 \implies$ for $y = 2 \in E'$ we have $\mathcal{V}(x, 2) = \mathcal{A}(x) = 1$.
3. If $x \notin X \implies \mathcal{A}(x) = 0 \implies$ for all $y \in E'$ we have $\mathcal{V}(x, y) = \mathcal{A}(x) = 0$.

Therefore, $X \in \text{NP}$. $\blacksquare$

### Theorem 2: $\text{NP} \subseteq \text{EXP}$
*Intuition:* If a hint has at most polynomial size $p(n)$, the total number of possible hints is at most $2^{p(n)}$. We can try them all by brute force!

**Formal proof:**
Let $X \in \text{NP}$. There exist a witness set $E'$, a polynomial verifier $\mathcal{V}$ of cost bounded by a polynomial $q(n)$, and a polynomial $p(n)$ such that every valid witness has size $|y| \le p(|x|)$.

We build a deterministic algorithm to solve $X$:
```text
given input x of size n = |x|:
    for each binary string y of length <= p(n):
        if V(x, y) == 1 then return 1
    return 0
```
Let's check it:
1. **Correctness:**
   * If $x \in X$, by definition of $\text{NP}$ there exists some $y \in E'$ with $|y| \le p(n)$ such that $\mathcal{V}(x, y) = 1$. The loop will eventually find it and return `1`.
   * If $x \notin X$, for all $y$ with $|y| \le p(n)$ we have $\mathcal{V}(x, y) = 0$. The loop will try them all without success and return `0`.
2. **Exponential cost:** Since a witness takes at most $p(n)$ bits, there are $\sum_{i=0}^{p(n)} 2^i = 2^{p(n)+1} - 1 = \mathcal{O}(2^{p(n)})$ possible candidates. Each iteration runs $\mathcal{V}(x, y)$ in time $q(n)$. The total worst-case cost is:
   $$
   \mathcal{O}\bigl(q(n) \cdot 2^{p(n)}\bigr)
   $$
   *(for example, if $q(n) = n^3$ and $p(n) = n^2$, it costs $n^3 \cdot 2^{n^2} \in \mathcal{O}(2^{n^k})$ for a sufficiently large $k$)*. Therefore, $X \in \text{EXP}$. $\blacksquare$

### The 3 Possibilities for $\text{P} \stackrel{?}{=} \text{NP}$
We know that $\text{P} \subseteq \text{NP} \subseteq \text{EXP}$ and that **$\text{P} \neq \text{EXP}$**. This leaves only three logically possible scenarios:

:::pnpviz
:::

Nobody has managed to prove whether $\text{P} = \text{NP}$ or $\text{P} \neq \text{NP}$ (it is one of the *Millennium Prize Problems* with a \$1 million reward). The scientific community works under hypothesis **(a)**: that verifying is strictly easier than solving ($\text{P} \subsetneq \text{NP}$).

---

## 7.3. Polynomial Reductions ($\le_p$)

A **reduction** is nothing more than a **translation between problems**. Imagine you need to solve problem $A$, but you only have a program (a "black box") that solves problem $B$. If you can translate any input of $A$ into an equivalent input of $B$ quickly, you can use $B$'s program to solve $A$.

### Formal Definition and Reading the Symbol $A \le_p B$
We say that **$A$ reduces polynomially to $B$** (written **$A \le_p B$**) if there exists a deterministic algorithm $\mathcal{F} : E \to E'$ satisfying **3 conditions**:

1. **Polynomial time:** Computing $\mathcal{F}(x)$ takes polynomial time in $|x|$.
2. **Polynomial size:** The output size $|\mathcal{F}(x)|$ is polynomial in $|x|$ *(generating a translation of size $2^n$ is not allowed!)*.
3. **Answer preservation:** For every input $x \in E$:
   $$x \in A \iff \mathcal{F}(x) \in B$$

> **How to read the symbol $A \le_p B$ and how to prove the double implication:**
> * Read $A \le_p B$ as: **"$A$ is at most as hard as $B$"** (in other words, $B$ is *at least as hard* as $A$).
> * In practice, the condition $x \notin A \implies \mathcal{F}(x) \notin B$ is usually proven via its **contrapositive** ($P \Rightarrow Q \equiv \neg Q \Rightarrow \neg P$), which is much more convenient:
>   * **($\implies$)** If $x \in A \implies \mathcal{F}(x) \in B$ *(if the original has a solution, the translation does too)*.
>   * **($\Longleftarrow$)** If $\mathcal{F}(x) \in B \implies x \in A$ *(if the translation has a solution, the original does too)*.

### Warm-up Example: `EVEN` $\le_p$ `ODD`
* `EVEN`: given $x \in \mathbb{N}$, decide whether $x$ is even.
* `ODD`: given $y \in \mathbb{N}$, decide whether $y$ is odd.
* **Reduction:** $\mathcal{F}(x) = x + 1$.
  * Adding $1$ takes linear time in the bits of $x$ and takes $\le |x| + 1$ bits.
  * $x$ is even $\iff x + 1$ is odd. Therefore, `EVEN` $\le_p$ `ODD`.

### Full Example: `KNAPSACK` $\le_p$ `0-1 LINEAR INEQUALITIES` (`0-1 ILP`)
* **`KNAPSACK`:** Given a capacity $C$, a minimum value $V$, and $n$ items with weights $p_1, \dots, p_n$ and values $v_1, \dots, v_n$, does there exist a selection $S \subseteq \{1, \dots, n\}$ such that $\sum_{i \in S} p_i \le C$ and $\sum_{i \in S} v_i \ge V$?
* **`0-1 LINEAR INEQUALITIES` (`0-1 ILP`):** Given an $m \times n$ integer matrix $A$ and an $m$-integer vector $b$, does there exist a binary vector $x \in \{0, 1\}^n$ such that $Ax \ge b$?
  *(For example: $2x + 3y - 2z \ge 4$, $x + 2z \ge 1$, $x + y + z \ge 1$ has binary solution $x=1, y=1, z=0$).*

### How Do We Perform the Translation?
Consider a concrete example of `KNAPSACK` with $C = 10$, $V = 7$, and $n = 4$ items:

| Item $i$ | $1$ | $2$ | $3$ | $4$ |
| :--- | :---: | :---: | :---: | :---: |
| **Weight $p_i$** | $8$ | $4$ | $5$ | $3$ |
| **Value $v_i$** | $3$ | $6$ | $2$ | $5$ |

We create a binary variable $x_i \in \{0, 1\}$ for each item with the intuition **$x_i = 1 \iff$ I take item $i$**. The two knapsack conditions are written:
* Total weight $\le 10$: $8x_1 + 4x_2 + 5x_3 + 3x_4 \le 10$. Since `0-1 ILP` requires $\ge$ inequalities, we multiply by $-1$:
  $$-8x_1 - 4x_2 - 5x_3 - 3x_4 \ge -10$$
* Total value $\ge 7$:
  $$3x_1 + 6x_2 + 2x_3 + 5x_4 \ge 7$$

In general, for any `KNAPSACK` input, $\mathcal{F}$ generates the two inequalities $\sum_{i=1}^n (-p_i)x_i \ge -C$ and $\sum_{i=1}^n v_i x_i \ge V$:
1. **Polynomial time and size:** We only copy the $2n + 2$ coefficients in a single linear pass.
2. **($\implies$)** If the knapsack has a valid selection $S$ (e.g., $S = \{2, 3\}$, weight $4 + 5 = 9 \le 10$ and value $6 + 2 = 8 \ge 7$), we set $x_i = 1$ if $i \in S$ and $0$ otherwise ($x = (0, 1, 1, 0)$), which automatically satisfies both inequalities.
3. **($\Longleftarrow$)** If the system has a binary solution $x \in \{0, 1\}^n$ (e.g., $x = (0, 1, 0, 1)$), we choose $S = \{i \mid x_i = 1\} = \{2, 4\}$ (weight $4 + 3 = 7 \le 10$ and value $6 + 5 = 11 \ge 7$), which is a valid selection for the knapsack.

---

### Fundamental Properties of Reductions

1. **Reflexivity:** $A \le_p A$ (via the identity function $\mathcal{F}(x) = x$).
2. **Transitivity:** If $A \le_p B$ via $\mathcal{F}$ and $B \le_p C$ via $\mathcal{G}$, then $A \le_p C$ by composing both translations ($\mathcal{G} \circ \mathcal{F}$).
3. **Closure of $\text{P}$ under reductions:** If $A \le_p B$ and $B \in \text{P}$, then **$A \in \text{P}$**.
   *(Very useful contrapositive: if $A \notin \text{P}$ and $A \le_p B$, then $B \notin \text{P}$).*

### Proof of Closure of $\text{P}$
Suppose $A \le_p B$ via a reduction $\mathcal{F}$ of polynomial cost $p(n)$ and that $B$ is solved by a polynomial algorithm $\mathcal{B}$ of cost $q(m)$. To solve $A$ on an input $x$ of size $n = |x|$:
1. We compute $x' = \mathcal{F}(x)$ in time $p(n)$. By definition of reduction, $|x'| \le r(n)$ for some polynomial $r(n)$.
2. We run $\mathcal{B}(x')$ in time $q(|x'|) \le q(r(n))$ and return its result.
* **Correctness:** $x \in A \iff \mathcal{F}(x) \in B \iff \mathcal{B}(\mathcal{F}(x)) = 1$.
* **Total time:** $p(n) + q(r(n))$. Since the sum and composition of polynomials always yield a polynomial, the new algorithm for $A$ is polynomial $\implies A \in \text{P}$. $\blacksquare$

---

## 7.4. $\text{NP}$-Completeness Theory

In Garey and Johnson's classic book there are three famous cartoons of an engineer who cannot find an efficient algorithm for the problem their boss asks for:
1. *"I can't find an efficient algorithm, I guess I'm just too dumb."*
2. *"I can't find an efficient algorithm because no such algorithm is possible!"* (but we often cannot prove this, because it would imply proving $\text{P} \neq \text{NP}$).
3. *"I can't find an efficient algorithm, but **neither can all these famous people**!"*

This third option is precisely **$\text{NP}$-completeness theory**: proving that a problem is at least as hard as *all* problems in $\text{NP}$ combined.

### Definitions: $\text{NP}$-Hard vs. $\text{NP}$-Complete
* **$\text{NP}$-hard:** A problem $A$ is $\text{NP}$-hard if every problem in $\text{NP}$ reduces to it in polynomial time:
  $$\forall B \in \text{NP},\quad B \le_p A$$
  *(Note: $A$ does **not** need to belong to $\text{NP}$; in fact, undecidable problems like the Halting Problem are $\text{NP}$-hard).*
* **$\text{NP}$-complete ($\text{NP-C}$):** A problem $A$ is $\text{NP}$-complete if it satisfies both conditions:
  1. **$A \in \text{NP}$**
  2. **$A$ is $\text{NP}$-hard**

  $\text{NP}$-complete problems are the **hardest problems inside $\text{NP}$**.

### Key Proposition: They All Fall Together
> **Proposition:** Let $A$ be an $\text{NP}$-complete problem. Then:
> $$\text{P} = \text{NP} \iff A \in \text{P}$$

**Proof:**
* **($\implies$):** Assume $\text{P} = \text{NP}$. Since $A$ is $\text{NP}$-complete, in particular $A \in \text{NP}$. Therefore $A \in \text{P}$.
* **($\Longleftarrow$):** Assume $A \in \text{P}$. We already know $\text{P} \subseteq \text{NP}$, so we only need to prove $\text{NP} \subseteq \text{P}$. Take any problem $X \in \text{NP}$. Since $A$ is $\text{NP}$-complete, it is $\text{NP}$-hard, and by definition $X \le_p A$. Since $A \in \text{P}$, by closure of $\text{P}$ under reductions we have $X \in \text{P}$. $\blacksquare$

**Corollary:** If there exists *even a single* $\text{NP}$-complete problem $A \in \text{P}$, then $\text{P} = \text{NP}$ and **every** $\text{NP}$-complete problem $B$ automatically falls into $\text{P}$ (either all are polynomial, or none is).

---

### The First $\text{NP}$-Complete Problem: Cook-Levin Theorem (1971)

To use reductions we need a first $\text{NP}$-complete problem proven "from scratch". That role is played by Boolean formula satisfiability:
* A **Boolean formula** combines Boolean variables with $\lor$ (OR), $\land$ (AND), and $\neg$ (NOT).
* A **literal** is a positive variable ($x$) or a negated variable ($\neg x$). A **clause** is a disjunction of literals ($x \lor \neg y \lor z$).
* A formula is in **Conjunctive Normal Form (CNF)** if it is a conjunction ($\land$) of clauses. Example:
  $$F(x, y, z) = (x \lor \neg y \lor z) \land (\neg x \lor \neg z)$$
* A formula is **satisfiable** if there exists an assignment of `0`/`1` values to the variables that makes the formula true (here, $x=1, y=0, z=0$).

We define `SAT` (satisfiable Boolean formulas) and `CNF-SAT` (satisfiable formulas in CNF).

> **Cook-Levin Theorem (1971):** `SAT` and `CNF-SAT` are **$\text{NP}$-complete**.

**Proof idea for `CNF-SAT`:**
1. **`CNF-SAT` $\in \text{NP}$:** The witness is the $n$-bit assignment $\alpha$ (one bit per variable, so $|\alpha| = n \le |F|$). The verifier substitutes the values of $\alpha$ and evaluates each clause and the final conjunction in polynomial time.
2. **`CNF-SAT` is $\text{NP}$-hard:** The core idea is that any polynomial-time algorithm over bits (specifically, the verifier $\mathcal{V}_x(y)$ of any problem $A \in \text{NP}$ with input $x$ fixed) can be simulated by a polynomial-size logic circuit of AND, OR, and NOT gates, which translates into a CNF formula $F_{\mathcal{V}_x}(y)$ that is satisfiable $\iff \exists y\ \mathcal{V}(x, y) = 1 \iff x \in A$.

---

### How to Prove a Problem Is $\text{NP}$-Complete in Practice

The formal definition of $\text{NP}$-hard would force us to build infinitely many reductions (from every problem in $\text{NP}$ to ours). This proposition saves us from having to do that:

> **Practical characterization:** A problem $A$ is $\text{NP}$-hard $\iff$ there exists **one** problem $Y$ already known to be $\text{NP}$-hard such that **$Y \le_p A$**.

**Proof:**
* **($\implies$):** If $A$ is $\text{NP}$-hard, every problem in $\text{NP}$ reduces to it. Choose $Y = \text{SAT}$ (which by Cook-Levin is $\text{NP}$-complete, so $Y \in \text{NP}$ and $Y \in \text{NP-hard}$). Since $Y \in \text{NP}$, we directly have $Y \le_p A$.
* **($\Longleftarrow$):** Suppose we have an $\text{NP}$-hard $Y$ with $Y \le_p A$. Take any $X \in \text{NP}$: since $Y$ is $\text{NP}$-hard, we have $X \le_p Y$; and by transitivity with $Y \le_p A$, we obtain $X \le_p A$. Therefore $A$ is $\text{NP}$-hard. $\blacksquare$

### Recipe for Proving $B$ Is $\text{NP}$-Complete
1. **Prove $B \in \text{NP}$:** define the witness, justify polynomial size, and describe a polynomial-time verifier.
2. **Prove $B$ is $\text{NP}$-hard:** pick an already known problem $A \in \text{NP-C}$ and build a polynomial reduction **$A \le_p B$** (polynomial time and size + $\implies$ and $\Longleftarrow$).

> **Watch the direction of the arrow $\le_p$!**
> * To prove $X$ is **easy** ($\in \text{P}$): reduce **to an easy one** ($X \le_p \text{Easy}$).
> * To prove $X$ is **hard** ($\text{NP}$-hard): reduce **from a hard one** ($\text{Hard} \le_p X$). Reducing $X \le_p \text{Hard}$ only proves $X$ is no *harder* than it, not that $X$ is hard!

---

## 7.5. The $\text{P}$ vs. $\text{NP-C}$ Boundary and Classic Reductions

Often, an $\text{NP}$-complete problem has restricted special cases that are in $\text{P}$. Let's look at the canonical problems of the course and **why** they fall on one side or the other:

| Problem | Decision Question | Witness ($\in \text{NP}$) | Class |
| :--- | :--- | :--- | :---: |
| **`1-SAT`** | CNF formula with $1$ literal per clause: is it satisfiable? | Boolean assignment | **$\text{P}$** |
| **`2-SAT`** | CNF formula with $\le 2$ literals per clause: is it satisfiable? | Boolean assignment | **$\text{P}$** |
| **`3-SAT`** | CNF formula with $\le 3$ literals per clause: is it satisfiable? | Boolean assignment | **$\text{NP-C}$** |
| **`CLIQUE`** | Does graph $G$ have a complete subgraph of $k$ vertices? | Set $C \subseteq V$ of size $k$ | **$\text{NP-C}$** |
| **`IS`** | Does graph $G$ have $k$ pairwise non-adjacent vertices (independent set)? | Set $H \subseteq V$ of size $k$ | **$\text{NP-C}$** |
| **`VC`** | Does graph $G$ have $k$ vertices touching all edges (vertex cover)? | Set $R \subseteq V$ of size $k$ | **$\text{NP-C}$** |
| **`k-COLOR`** ($k \le 2$) | Can $G$ be colored with $\le k$ colors with no equal adjacent vertices? | Color assignment | **$\text{P}$** |
| **`k-COLOR`** ($k \ge 3$) | Can $G$ be colored with $\le k$ colors with no equal adjacent vertices? | Color assignment | **$\text{NP-C}$** |

---

### 1. The `k-SAT` Family: Why $2$ Is Easy and $3$ Explodes

* **`1-SAT` $\in \text{P}$:** Each clause forces the value of one variable. The formula is satisfiable $\iff$ $x$ and $\neg x$ never appear together (checkable in linear time).
* **`2-SAT` $\in \text{P}$:** Every clause of 1 or 2 literals is equivalent to two logical implications:
  $$(a \lor b) \equiv (\neg a \implies b) \land (\neg b \implies a), \qquad (a) \equiv (\neg a \implies a)$$
  We build a **directed graph** with vertices $x$ and $\neg x$ for each variable and an arc $u \to v$ for each implication $u \implies v$.
  * *Lemma:* The formula is unsatisfiable $\iff$ there exists some variable $x$ with a directed path from $x$ to $\neg x$ **and** from $\neg x$ to $x$ (if $x=1$ forces $\neg x=1$ and vice versa, there is an unavoidable contradiction). This is checked in polynomial time by searching paths (BFS/DFS or strongly connected components).

* **`CNF-SAT` $\le_p$ `3-SAT` (`3-SAT` $\in \text{NP-C}$):**
  Clauses of size $\le 3$ are already valid. To split a long clause with $k > 3$ literals, such as $(a_1 \lor a_2 \lor a_3 \lor a_4 \lor a_5)$, we introduce new auxiliary "bridge" variables $z_2, \dots, z_{k-2}$:
  $$(a_1 \lor a_2 \lor z_2) \land (\neg z_2 \lor a_3 \lor z_3) \land (\neg z_3 \lor a_4 \lor a_5)$$
  * *Why does it work?* If all $a_i$ were false, the 1st clause would force $z_2 = 1$, the 2nd would force $z_3 = 1$, and the last would become $(\neg 1 \lor 0 \lor 0) = 0$ (unsatisfiable!). Conversely, if some $a_i$ is true (e.g., $a_3 = 1$), we can set $z_2 = 1$ and $z_3 = 0$ so all new clauses are true. In general:
  $$(a_1 \lor a_2 \lor z_2) \land (\neg z_2 \lor a_3 \lor z_3) \land \dots \land (\neg z_{k-2} \lor a_{k-1} \lor a_k)$$

---

### 2. Graph Reductions: `CLIQUE`, `IS`, and `VC`

### `CNF-SAT` $\le_p$ `CLIQUE`
* **Intuition:** A CNF formula with $m$ clauses $C_1, \dots, C_m$ is satisfiable if and only if we can **pick one literal from each clause** so that all chosen literals can be true simultaneously (no contradiction of the form $x$ and $\neg x$).
* **Construction of $\mathcal{R}(F) = (G, m)$:**
  * **Vertices $V$:** One vertex $(l_i, j)$ for each occurrence of a literal $l_i$ inside clause $C_j$.
  * **Edges $E$:** We connect $(l_i, j)$ with $(l_k, j')$ if and only if:
    1. They belong to **different clauses** ($j \neq j'$), and
    2. They are **compatible** ($\neg l_i \neq l_k$, i.e., one is not the negation of the other).
* **Equivalence $F \in \text{CNF-SAT} \iff (G, m) \in \text{CLIQUE}$:**
  * **($\implies$):** If $\alpha$ satisfies $F$, in each of the $m$ clauses there is at least one literal true under $\alpha$. Since all are true at the same time, they cannot contradict each other and belong to different clauses: hence they have all edges between them and form a clique of size $m$.
  * **($\Longleftarrow$):** If $G$ has a clique of size $m$, since there are no edges within the same clause, the $m$ vertices must lie one in each clause $C_1, \dots, C_m$. Since they are all connected, no pair is contradictory, so we can set all $m$ literals to true simultaneously and satisfy $F$.

### `CLIQUE` $\le_p$ `IS` (Independent Set)
A set of vertices has **all** edges between them in $G$ $\iff$ it has **no** edges between them in the complement graph $\overline{G}$ (same vertices, swapping edges and non-edges).
* **Reduction:** $\mathcal{F}(G, k) = (\overline{G}, k)$.

### `IS` $\le_p$ `VC` (Vertex Cover)
* **Intuition:** A set $H \subseteq V$ is independent $\iff$ no edge has both endpoints inside $H$ $\iff$ every edge has at least one endpoint outside $H$ (in $V \setminus H$) $\iff$ $V \setminus H$ is a vertex cover!
* **Reduction:** Given $(G, k)$ with $n = |V|$, we return $\mathcal{F}(G, k) = (G, n - k)$.
  * $G$ has an independent set $H$ of size $k$ $\iff$ $G$ has a vertex cover $V \setminus H$ of size $n - k$.

---

### 3. Coloring Reductions: `k-COLOR`

* **`1-COLOR` and `2-COLOR` $\in \text{P}$:** A graph is 1-colorable $\iff$ it has no edges ($E = \emptyset$). It is 2-colorable $\iff$ it is bipartite (no odd cycles), checkable with a BFS/DFS in $\Theta(n + m)$.

* **`CNF-SAT` $\le_p$ `3-COLOR`:**
  Given a CNF formula $F$, we want to build a graph $G$ with 3 colors that we interpret as **Yellow = True**, **Red = False**, and **Blue = Base/Auxiliary**:
  1. **Palette triangle (`R`, `Y`, `B`):** We connect 3 special vertices in a triangle. In any 3-coloring they have different colors; without loss of generality we call them *Red* (`R`), *Yellow* (`Y`), and *Blue* (`B`).
  2. **Variable gadgets:** For each variable $x$, we create a vertex $x$ and a vertex $\overline{x}$, connect them to each other, and connect both to `B` (a triangle). This forces one to have color `Y` (*true*) and the other `R` (*false*).
  3. **Clause gadgets:** For each clause $(l_1 \lor l_2 \lor \dots \lor l_m)$, we add a small network of auxiliary vertices connected to `Y` (and to `R` at the final end if $m$ is odd) with this key property:
     * If **all** literals $l_i$ have color `R` (*false*), the available colors get blocked along the chain and the last vertex is left with no valid color.
     * If **at least one** literal has color `Y` (*true*), the blockage breaks and a valid 3-coloring can be extended.

  Therefore, $F$ is satisfiable $\iff G$ is 3-colorable.

* **`3-COLOR` $\le_p$ `k-COLOR` ($k > 3$):**
  Given a graph $G$, we add $k - 3$ new vertices forming a complete subgraph $K_{k-3}$, and connect each of these $k - 3$ vertices to **all** vertices of $G$.
  * The $k - 3$ new vertices must receive $k - 3$ colors different from each other and different from those used in $G$, leaving exactly $3$ free colors to color $G$. Therefore, $G \in \text{3-COLOR} \iff G' \in \text{k-COLOR}$.

---

### Topic Reduction Summary Tree

:::reductiontreeviz
:::

> **Final exam takeaway:** The fact that a general problem is $\text{NP}$-complete (such as `CNF-SAT` or `3-COLOR`) does **not** prevent strongly restricted variants from being in $\text{P}$ (such as `2-SAT` or `2-COLOR`, or a graph with components of size bounded by a constant). When proving NP-completeness, always make sure to give the 3 steps of $\text{NP}$ and reduce **from the known NP-complete problem to the new problem** ($A_{\text{NP-C}} \le_p B$).
