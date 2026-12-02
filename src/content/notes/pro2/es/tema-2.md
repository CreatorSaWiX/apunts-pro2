---
title: "Tema 2: Pilas y colas"
description: "Estructuras de datos lineales de acceso restringido y convenciones en C++."
readTime: "8 min"
order: 2
hasSolutions: true
---

## 2.1 Convenciones de C++

Durante el curso utilizaremos algunas buenas prácticas para escribir código seguro y legible. Estas convenciones se suman a los conceptos ya vistos anteriormente (`inline`, `static` o `template`).

- **Nombre de atributos privados (`_`)**: Los atributos privados acaban con guion bajo para diferenciarlos intuitivamente de los parámetros de fuera de la clase. Ej: `valor_`.
- **Lista de inicializadores (`:`)**: Se utiliza en el `cpp` para construir directamente los atributos de la clase antes de entrar a las llaves del constructor, mejorando el rendimiento respecto a asignarlo a posteriori.
- **Precondiciones (`assert`)**: Detiene la ejecución del programa inmediatamente si una condición es falsa, evitando propagar errores silenciosos y alertando al programador de irregularidades de uso. Necesita `#include <cassert>`.

```cpp [Caixa.cpp]
#include "Caixa.hh"
#include <cassert>

// Uso de la lista de inicializadores (:) y assert
Caixa::Caixa(int valor_inicial) : valor_(valor_inicial) {
    assert(valor_inicial >= 0); // Detiene el programa si el valor es negativo
}
```

:::oopviz{simulation="convencions_cpp"}
:::

---

## 2.2 Eficiencia y notación Big-O ($\mathcal{O}$)

En algoritmia, la **notación Big-O ($\mathcal{O}$)** (del alemán *Ordnung*, orden de crecimiento) se utiliza para medir cómo aumenta el **tiempo de ejecución** de un programa a medida que crece el volumen de datos de entrada ($n$):

- **$\mathcal{O}(1)$ (Coste constante):** El tiempo es fijo y no depende de $n$.
  ```cpp
  int primero = v[0]; // Acceso directo por índice
  int suma = a + b;   // Operación aritmética simple
  ```

- **$\mathcal{O}(n)$ (Coste lineal):** El tiempo crece proporcionalmente a $n$.
  ```cpp
  // Recorre n elementos una vez
  for (int i = 0; i < n; ++i) {
      cout << v[i] << " ";
  }
  ```

- **$\mathcal{O}(n^2)$ (Coste cuadrático):** El tiempo crece con el cuadrado de $n$.
  ```cpp
  // Bucles anidados: n x n operaciones
  for (int i = 0; i < n; ++i) {
      for (int j = 0; j < n; ++j) {
          // Operaciones para cada pareja (i, j)
      }
  }
  ```

En PRO2 diseñamos y elegimos estructuras de datos procurando que las operaciones frecuentes (insertar, consultar, borrar) tengan un coste mínimo, idealmente **$\mathcal{O}(1)$**.

---

## 2.3 La pila (`stack`)

Estructura de datos lineal con política **LIFO (Last In, First Out)**: el último elemento en entrar es el primero en salir.

### Implementación interna
A nivel interno encapsula un `std::vector` y restringe las operaciones exclusivamente a su extremo final (la *cima*), manteniendo un coste temporal fijo $\mathcal{O}(1)$.

<details>
<summary>Ejemplo simplificado de interfaz <code>Stack.hh</code> propia</summary>

```cpp
#ifndef STACK_HH
#define STACK_HH
#include <vector>
#include <cassert>

template <typename T>
class Stack {
    std::vector<T> elems_; 

public:
    void push(const T& x) { elems_.push_back(x); }
    void pop() {
        assert(elems_.size() > 0);
        elems_.pop_back(); 
    }
    const T& top() const {
        assert(elems_.size() > 0);
        return elems_.back();
    }
    bool empty() const { return elems_.empty(); }
    int size() const { return elems_.size(); }
};
#endif
```
</details>

### Uso de `<stack>` de C++
La librería de C++ proporciona la clase ya fabricada `std::stack`. Todas estas operaciones tienen coste constante $\mathcal{O}(1)$:

:::stackviz
:::

- **`push(x)`**: Añade el valor `x` por encima (en la cima).
- **`top()`**: Consulta (devuelve) el elemento de la cima sin borrarlo.
- **`pop()`**: Elimina el elemento superior. **Solo lo elimina, no lo devuelve**.

```cpp
#include <stack>
using namespace std;

stack<int> S;
S.push(10);      // S: [10]
S.push(20);      // S: [10, 20] <- Cima
int x = S.top(); // Nos guardamos x=20
S.pop();         // Extrae el 20. S: [10] <- Cima
```

:::oopviz{simulation="pila_cpp"}
:::

---

## 2.4 La cola (`queue`) 

Estructura de datos lineal con política **FIFO (First In, First Out)**: el primero en entrar es el primero en salir. Se trata de una cola convencional (se llega por detrás, se extrae por delante).

### Implementación interna: La eficiencia
A diferencia de la pila, borrar metódicamente al principio de un `std::vector` tiene un elevado coste $\mathcal{O}(n)$, porque hay que desplazar obligatoriamente el resto de elementos para llenar el agujero de memoria. 
Por eso, la cola no utiliza un vector de base sino generalmente un **`std::deque`** (Double Ended Queue), un soporte optimizado que permite tanto inserciones por la derecha como extracciones por la izquierda constantemente en $\mathcal{O}(1)$.

<details>
<summary>Ejemplo simplificado de interfaz <code>Queue.hh</code> propia usando <code>deque</code></summary>

```cpp
#ifndef QUEUE_HH
#define QUEUE_HH
#include <deque>
#include <cassert>

template <typename T>
class Queue {
    std::deque<T> elems_;

public:
    void push(const T& x) { elems_.push_back(x); }
    void pop() {
        assert(elems_.size() > 0);
        elems_.pop_front();
    }
    const T& front() const {
        assert(elems_.size() > 0);
        return elems_.front();
    }
    bool empty() const { return elems_.empty(); }
    int size() const { return elems_.size(); }
};
#endif
```
</details>

### Uso de `<queue>` de C++
Proporcionado mediante `std::queue`. Métodos $\mathcal{O}(1)$:

:::queueviz
:::

- **`push(x)`**: Añade `x` al final (ingresando a la fila).
- **`front()`**: Consulta el elemento de delante (el primero dispuesto para salir).
- **`pop()`**: Elimina y libera el elemento de delante (sin devolverlo).

```cpp
#include <queue>
using namespace std;

queue<int> Q;
Q.push(10);        // Q: delante[10]detrás
Q.push(20);        // Q: delante[10, 20]detrás.
int x = Q.front(); // x=10, quien era primero en la fila.
Q.pop();           // Extrae elemento delantero. Q: delante[20]detrás.
```
