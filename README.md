# Bitácora del Soberano

Dashboard de gamificación personal — vanilla HTML/CSS/JS, sin dependencias, listo para GitHub Pages.

## Filosofía del puntaje
El XP premia **proceso**, no resultado. Ganar dinero o levantar más peso da bonus, pero
la base del sistema es la adherencia diaria: eso es lo que en un juego se siente como
"ganas de aparecer" en vez de "tengo que aparecer".

## Motor de niveles (Hoja de Ruta)
| Etapa | XP mínimo |
|---|---|
| I · Ermitaño | 0 |
| II · Mago | 1000 |
| III · Héroe | 3000 |
| IV · Soberano-Dionisio | 7000 |

## Hábitos clase S
- Cada check-in diario da **10 XP × multiplicador de racha** (hasta 2x a partir del día 70 de racha continua).
- Sistema de **2 vidas por hábito**: un día perdido consume una vida, no rompe la racha. Sin vidas, el próximo fallo resetea racha y recarga las vidas.
- El motor reconcilia automáticamente los días no marcados al volver a abrir el dashboard.

## Trading (disciplina CRT)
- Operación cumpliendo reglas de riesgo: **+15 XP**, con bonus **+25** si gana con RR ≥ 2.
- Romper cualquier regla (riesgo, RR mínimo, un trade por día): **-30 XP**, incluso si el trade ganó.
- El objetivo del formulario es hacer visible que el proceso vale más que el resultado individual.

## Físico
- Sesión de gimnasio registrada: **+20 XP** fijo.
- Nuevo PR de press de banca: **+5 XP por cada kg de mejora** sobre el mejor histórico.

## Metas ancla (barras de progreso)
- Retiro acumulado de cuentas de fondeo → **$1,000**
- Press de banca → **100 kg**
- Recomposición corporal → **85 kg**

## Cofre (recompensa variable)
~22% de probabilidad de un bonus extra aleatorio (5-20 XP) al completar hábitos, trades
ganadores o sesiones de gym. Es la única pieza de azar del sistema — variable reward
schedule, igual que un loot drop, para que el cerebro no se acostumbre a un valor fijo.

## Datos
Todo se guarda en `localStorage` del navegador. Usá el botón **Exportar JSON** seguido
para tener respaldo — no hay backend ni base de datos.

## Deploy en GitHub Pages
1. Subí los 4 archivos (`index.html`, `style.css`, `script.js`, `README.md`) a un repo nuevo.
2. Settings → Pages → Branch: `main` / `root`.
3. Listo, queda en `https://<usuario>.github.io/<repo>/`.

## Próximas iteraciones sugeridas
- Sección semanal con resumen de XP ganado por categoría (hábitos / trading / físico).
- Vincular el "streak" de hábitos a un efecto visual en la carta de nivel (ej. sigilo que se enciende).
- Historial de niveles alcanzados con fecha, para el binder físico de la Hoja de Ruta.
