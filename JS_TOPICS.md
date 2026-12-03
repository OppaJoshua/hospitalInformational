# JavaScript Topics Coverage (`script.js`)

| # | Topic | Variation required | Included? | Where in `script.js` |
|---|-------|--------------------|-----------|----------------------|
| 1 | **Variables** | `const` for fixed references, `let` for mutable values; string/number/boolean primitives | Yes | `const departments` (L4), `let activeDept` (L24), `let availableOnly = true` (L25) |
| 2 | **Arrays** | Array literal of objects + `push()` + index-based `for` loop | Yes | `const services = [...]` (L129), `.push()` (L223, L251, L283–286, L311), `for (let i = 0; ...)` (L367) |
| 3 | **Objects** | Object literal with dot notation + a `describe()` method | Partial | Object literals & dot notation used (`departments`, `ICONS`, `doc.name`), but no `describe()` method |
| 4 | **Functions** | Named function declarations and exported functions with parameters + `return` | Partial | Named function declarations with parameters & `return` exist (`showToast(message)` L30, `renderDoctors()` L62), but no `export`ed functions |
| 5 | **Factory** | Factory function returning an object literal | No | Not present |
| 6 | **Singleton** | Class with a static private instance + `getInstance()` | No | Not present |
