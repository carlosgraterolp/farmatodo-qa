# Prueba de QA Farmatodo

[🇬🇧 Read in English](./README.md)

Evaluación técnica de QA con Playwright + TypeScript que cubre dos suites de pruebas:

- **Prueba 1 — Integración API** — Cadena de evolución de Squirtle en PokéAPI
- **Prueba 2 — E2E** — Flujo completo de compra en SauceDemo

El proyecto aplica el modo estricto de TypeScript en todo momento, utiliza una arquitectura de capa de servicio para la suite de API y Page Object Model para la suite E2E, e incluye un reporter verbose personalizado que muestra cada acción y aserción sin modificar ningún archivo de prueba.

---

## Stack tecnológico

| Herramienta | Versión |
|---|---|
| Playwright | ^1.44 |
| TypeScript | ^5.4 |
| Node.js | ≥ 18 |

---

## Instalación

```bash
npm install
npx playwright install --with-deps chromium
```

---

## Ejecución de pruebas

### `npm test`

Ejecuta ambas suites (API + E2E) en modo headless de forma secuencial.
Usa el reporter estándar `list` en la terminal y genera un reporte HTML guardado en `playwright-report/`.

```bash
npm test
```

**Cuándo usarlo:** ejecución por defecto — pipelines de CI, verificaciones pre-commit, regresión completa.

---

### `npm run test:api`

Ejecuta únicamente la prueba de integración con PokéAPI.

```bash
npm run test:api
```

**Cuándo usarlo:** cuando se trabaja sobre la prueba de API o la capa de servicios/utilidades y se quiere retroalimentación rápida sin ejecutar el navegador.

---

### `npm run test:e2e`

Ejecuta únicamente la prueba E2E de checkout en SauceDemo.

```bash
npm run test:e2e
```

**Cuándo usarlo:** cuando se trabaja sobre los page objects o el flujo E2E y se quiere retroalimentación rápida sin la prueba de API.

---

### `npm run test:headed`

Ejecuta ambas suites con el navegador visible. No se aplica ninguna desaceleración — las interacciones ocurren a velocidad normal.

```bash
npm run test:headed
```

**Cuándo usarlo:** verificación visual rápida de que el flujo del navegador se completa correctamente, sin la sobrecarga de `test:debug`.

---

### `npm run test:verbose`

Ejecuta ambas suites en modo headless y activa el `VerboseReporter` personalizado. Cada acción definida con `test.step` y cada aserción con `expect` se imprime en la terminal con su resultado y duración.

Establece `VERBOSE=1` internamente — no se requiere variable de entorno manual.

```bash
npm run test:verbose
```

**Cuándo usarlo:** investigación de fallos, revisión de cobertura de pruebas u onboarding — cualquier momento en que se necesite un trazado completo de lo que se ejecutó y en qué orden.

---

### `npm run test:debug`

Ejecuta únicamente la suite E2E con:
- Navegador visible (`headless: false`)
- 800ms de espera antes de cada interacción con el navegador (`slowMo: 800`)
- Reporter verbose **habilitado automáticamente** (no requiere flag adicional)

Establece `DEBUG_E2E=1` internamente.

```bash
npm run test:debug
```

**Cuándo usarlo:** observar el flujo de checkout paso a paso en un navegador visible mientras se sigue la ejecución en la terminal. La pausa de 800ms da tiempo suficiente para ver cada interacción antes de que se dispare la siguiente.

---

### `npm run test:report`

Abre en el navegador el reporte HTML generado por la última ejecución de pruebas. Esto no es una ejecución de pruebas.

```bash
npm run test:report
```

**Cuándo usarlo:** revisar resultados, capturas de pantalla y trazas de la ejecución más reciente de `npm test` o `npm run test:e2e`.

---

## Variables de entorno

Los scripts anteriores establecen sus variables de entorno automáticamente, pero también pueden combinarse manualmente para ejecuciones específicas:

| Variable | Efecto | Establecida por |
|---|---|---|
| `VERBOSE=1` | Activa el `VerboseReporter` para cualquier ejecución | `test:verbose` |
| `DEBUG_E2E=1` | Headed + 800ms slowMo + reporter verbose para E2E | `test:debug` |

**Ejemplos:**

```bash
# Salida verbose solo para la suite de API
VERBOSE=1 npm run test:api

# Salida verbose solo para la suite E2E
VERBOSE=1 npm run test:e2e
```

---

## Cómo interpretar la salida verbose

Cuando `VERBOSE=1` o `DEBUG_E2E=1` está activo, el `VerboseReporter` reemplaza al reporter por defecto e imprime un trazado estructurado para cada prueba.

```
──────────────────────────────────────────────────
  Verbose run — 2 tests
──────────────────────────────────────────────────

  TEST  <título de la prueba>
  FILE  <ruta relativa al archivo spec>
  ──────────────────────────────────────────────
  ▶ <título del paso>              ← acción o aserción iniciando
    ▶ <aserción anidada>           ← llamada a expect() dentro del paso
    ✓ <aserción anidada>           ← aserción superada
  ✓ <título del paso>  (Xms)      ← paso completado, duración mostrada
  ✗ <título del paso>             ← paso fallido
      <mensaje de error>          ← primera línea del motivo del fallo

  ✓ PASSED  <título de la prueba>  (Xms)
  ──────────────────────────────────────────────

──────────────────────────────────────────────────
  PASSED  —  total time: Xms
──────────────────────────────────────────────────
```

**Guía de símbolos:**

| Símbolo | Significado |
|---|---|
| `▶` | El paso o la aserción está comenzando |
| `✓` | El paso o la aserción fue superado/a |
| `✗` | El paso o la aserción falló |

**Categorías de pasos mostradas:**

| Categoría | Qué cubre |
|---|---|
| `test.step` | Acciones nombradas definidas en el spec (`▶ Add product to cart`) |
| `expect` | Cada llamada a `expect(...)` (`▶ Expect "toHaveURL"`) |

Las llamadas directas a la API de Playwright (`locator.click`, `page.goto`, etc.) se excluyen intencionalmente — generarían decenas de líneas por paso y ocultarían la información relevante.

---

## Detalle de las pruebas

### Prueba 1 — PokéAPI: Cadena de evolución de Squirtle

**Archivo:** `tests/api/pokemon-evolution.spec.ts`

**Qué hace:**

1. `GET /pokemon/squirtle` — obtiene el recurso base del Pokémon
2. Sigue el `species.url` → `GET /pokemon-species/7/`
3. Sigue el `evolution_chain.url` → `GET /evolution-chain/3/`
4. Recorre recursivamente el árbol de la cadena para extraer todos los nombres de especies
5. Obtiene el peso de cada miembro de la cadena **en paralelo**
6. Ordena los resultados alfabéticamente usando un insertion sort personalizado (sin `.sort()`)
7. Imprime la tabla ordenada en la terminal
8. Verifica que cada respuesta de la API devolvió el código de estado 200
9. Verifica que la cadena contiene exactamente `squirtle`, `wartortle`, `blastoise`
10. Verifica que el orden es correcto mediante una comprobación por pares con `≤`

**Salida esperada en consola:**

```
========================================
  Squirtle Evolution Chain — Sorted
========================================
  Name             Weight (hg)
  ────────────────────────────
  blastoise                855
  squirtle                  90
  wartortle                225
========================================
```

> Los pesos están en hectogramos (hg) tal como los devuelve PokéAPI.

---

### Prueba 2 — E2E: Checkout en SauceDemo

**Archivo:** `tests/e2e/checkout.spec.ts`
**Sitio objetivo:** `https://www.saucedemo.com`

**Credenciales** (visibles en la página de login y almacenadas en `fixtures/index.ts`):

| Campo | Valor |
|---|---|
| Usuario | `standard_user` |
| Contraseña | `secret_sauce` |

**Datos del formulario de checkout** (almacenados en `fixtures/index.ts`):

| Campo | Valor |
|---|---|
| Nombre | `Jane` |
| Apellido | `Doe` |
| Código postal | `10001` |

**Qué hace:**

1. Navega a `https://www.saucedemo.com` e inicia sesión
2. Verifica que la URL cambia a `/inventory`
3. Encuentra "Sauce Labs Fleece Jacket" y captura su nombre y precio
4. Agrega el producto al carrito
5. Abre el carrito — verifica que el nombre y precio capturados coinciden exactamente
6. Continúa al checkout y completa el formulario
7. Verifica que la URL avanza a `/checkout-step-two`
8. Hace clic en Finalizar — verifica que la URL llega a `/checkout-complete`
9. Verifica que el encabezado de confirmación "Thank you for your order" es visible

---

## Estructura del proyecto

```
├── tests/
│   ├── api/
│   │   └── pokemon-evolution.spec.ts   # Prueba de API — orquestación y aserciones
│   └── e2e/
│       └── checkout.spec.ts            # Prueba E2E — orquestación y aserciones
├── pages/                              # Clases del Page Object Model (E2E)
│   ├── LoginPage.ts
│   ├── InventoryPage.ts
│   ├── CartPage.ts
│   ├── CheckoutPage.ts
│   ├── CheckoutOverviewPage.ts
│   └── CheckoutCompletePage.ts
├── services/
│   └── pokemon.service.ts              # Capa HTTP para PokéAPI
├── utils/
│   ├── evolutionParser.ts              # Recorrido recursivo de la cadena
│   ├── customAlphabeticalSort.ts       # Insertion sort (sin .sort())
│   ├── assertOrder.ts                  # Aserción de orden alfabético reutilizable
│   └── apiValidators.ts               # Validadores de contrato en tiempo de ejecución para PokéAPI
├── reporters/
│   └── VerboseReporter.ts              # Reporter personalizado de Playwright (VERBOSE / DEBUG_E2E)
├── fixtures/
│   ├── testData.ts                     # Constantes estáticas de prueba
│   └── index.ts                        # Fixtures tipados de Playwright con soporte para variables de entorno
├── types/
│   ├── pokemon.ts                      # Interfaces TypeScript para respuestas de PokéAPI
│   └── sauce.ts                        # Interfaces TypeScript para datos de fixtures E2E
├── playwright.config.ts
├── tsconfig.json
└── package.json
```

---

## Decisiones de diseño

### POM para E2E

Cada página lógica del flujo de SauceDemo tiene su propia clase. La clase es responsable de:

- Locators (campos privados, declarados en línea)
- Acciones (métodos que interactúan con el DOM)

Los archivos de prueba contienen **únicamente** lógica de prueba y aserciones — ningún selector se filtra hacia los specs. El modelo se mantiene deliberadamente plano: sin clase base, sin herencia. Tres líneas de código repetidas son preferibles a una abstracción prematura.

### Capa de servicio para API

La prueba de API no tiene UI, por lo que el POM no aplica semánticamente. En su lugar:

- `services/pokemon.service.ts` — wrapper HTTP ligero; una función por endpoint. Devuelve el estado crudo + JSON tipado para que los llamadores decidan qué verificar.
- `utils/evolutionParser.ts` — función pura; recorre el árbol recursivo `evolves_to` y devuelve los nombres.
- `utils/customAlphabeticalSort.ts` — función pura; ordena sin usar `Array.prototype.sort`.
- El archivo de prueba orquesta las llamadas, pasa datos entre pasos y contiene todas las aserciones.

Esta separación permite que cada pieza pueda ser probada o reemplazada de forma independiente.

### Ordenamiento personalizado

Se eligió **insertion sort** sobre otros algoritmos O(n²) porque:

1. Se lee de forma natural de arriba a abajo sin ramas que oscurezcan la intención.
2. Para cadenas de evolución (≤ ~4 elementos) el rendimiento es irrelevante.
3. Es amigable con operaciones in-place; la implementación devuelve un nuevo arreglo por pureza.

El resultado ordenado se verifica en la prueba mediante una comprobación por pares con `≤`, evitando depender de una lista de referencia ordenada (lo que reintroduciría `.sort()` en la aserción). El mismo núcleo de insertion sort se reutiliza tanto para `PokemonInfo[]` (ordenado por nombre) como para `string[]` (usado en la aserción de miembros de la cadena), manteniendo el algoritmo en un solo lugar.

### Reporter verbose

`reporters/VerboseReporter.ts` implementa la interfaz `Reporter` de Playwright y se conecta a los eventos `onStepBegin` / `onStepEnd`. Playwright rastrea automáticamente tres categorías de pasos:

- `test.step` — acciones nombradas definidas por el usuario
- `expect` — cada llamada a una aserción
- `pw:api` — llamadas crudas a la API del navegador (interacciones con locators, navegación, etc.)

El reporter expone únicamente `test.step` y `expect`, ofreciendo un trazado limpio de acciones y aserciones sin ruido de llamadas individuales a locators. Lo más importante es que esto **no requiere ningún cambio en los archivos de prueba ni en los page objects** — el reporter lee los pasos que Playwright ya rastrea internamente.

Se activa mediante `VERBOSE=1` para cualquier suite, y automáticamente mediante `DEBUG_E2E=1` junto con la configuración de debug del navegador, de modo que un desarrollador observando el navegador también obtiene un trazado sincronizado en la terminal.

### Fixtures de Playwright para datos E2E

`fixtures/index.ts` extiende el `test` base de Playwright con tres fixtures tipados: `credentials`, `checkoutFormData` y `productName`. Cada uno lee primero una variable de entorno y cae en el valor por defecto codificado:

| Fixture | Variable de entorno |
|---|---|
| `credentials.username` | `SAUCE_USERNAME` |
| `credentials.password` | `SAUCE_PASSWORD` |
| `checkoutFormData.firstName` | `CHECKOUT_FIRST_NAME` |
| `checkoutFormData.lastName` | `CHECKOUT_LAST_NAME` |
| `checkoutFormData.postalCode` | `CHECKOUT_POSTAL_CODE` |
| `productName` | `TARGET_PRODUCT_NAME` |

Esto significa que cualquier entorno de CI puede sobreescribir los datos de prueba sin tocar los archivos fuente, y la firma de la función de prueba documenta explícitamente sus dependencias de datos.

---

## Supuestos

- El objetivo E2E es `https://www.saucedemo.com` — el sitio de demostración estándar de Sauce Labs. Las credenciales (`standard_user` / `secret_sauce`) se muestran en la página de inicio de sesión.
- PokéAPI es pública y no requiere autenticación.
- Los valores de peso se devuelven en hectogramos (hg) según la documentación de PokéAPI.
- "Sauce Labs Fleece Jacket" siempre está disponible en la vista de inventario por defecto.
- Las pruebas se ejecutan en serie (`workers: 1`) para evitar condiciones de carrera en un sitio de demostración remoto compartido.
