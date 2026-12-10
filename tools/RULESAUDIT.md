# Auditoría con oráculo de reglas — Cthulhu: Dark Providence

`audit/oracle.js` corre partidas IA (política entrenada o aleatoria) en 1–5 jugadores y solitario y, tras cada respuesta, recalcula desde el REGLAMENTO (no desde el código del motor) lo que debe cumplirse.

Uso: `node audit/oracle.js <partidas> <semilla> [ai|random]` · `ONLY=<semilla>` · `ENGINE=<ruta>` (motor mutado).

## Reglas verificadas
| ID | Regla |
|----|-------|
| R-CUBOS | 19 cubos de Influencia por jugador (suministro + generales + Limbo + tablero) |
| R-CORDURA | Bolsa de 18 fichas (12 locura, 6 cordura) conservadas (incl. fichas retiradas y locura de Cultistas en solitario) |
| R-PISTAS | Ritual e Investigación entre 0 y 15 |
| R-AGENTES | 6 marcos de Agente por jugador |
| R-LOCKS | 12 Locks en total |
| R-LOCURA-FIN | 3ª locura (5ª con Carl Jung) de Investigador o Disidente (también Disidente Cultista) dispara el fin; un Cultista continúa |
| R-FIN-PISTA | Última casilla de Ritual/Investigación dispara el fin |
| R-ACCIONES | 2 acciones por turno; no se ofrecen acciones con 0 restantes |
| R-RECLAMAR-1ª | Reclamar solo como primera acción |
| R-MANO | Al terminar el turno se roba hasta 5 cartas (6 con Henry Armitage); no se descarta de más (reglamento p.8) |
| R-PUNTOS | Puntuación final recalculada desde el reglamento: 3 PV de Lealtad no revelada, −3 Disidente revelado, pista según alineamiento, Gates sellados/protegidos, Agentes asesinados |
| R-FIN-PV / LOCURA / PISTA2 | La causa del fin se cumple en el estado (umbral 22/26/30/33 PV para 5/4/3/2) |
| R-GANADOR | El ganador tiene el máximo total entre los no eliminados |
| R-BLOQUEO | Toda partida termina |

## Resultado
600 partidas con la IA entrenada y 300 con juego aleatorio (semillas 1–100/500+, modos 1–5): 0 violaciones tras triage.
Falsos positivos corregidos en el oráculo: cordura de Cultistas en solitario (`sol.ins` y fichas retiradas), acciones canceladas (contador «N restantes» del menú), eliminación por alineamiento (`result.eliminated`), estados intermedios (se comprueba solo en menús) y límite de mano (el reglamento solo roba hasta 5, no descarta).

## Prueba de mutación (todas detectadas)
Bolsa 11/6 (R-CORDURA), reclamar fuera de la 1ª acción (R-RECLAMAR-1ª), robo hasta 7 (R-MANO), 3 acciones por turno (R-ACCIONES), −2 en vez de −3 al Disidente (R-PUNTOS), 2 en vez de 3 PV de Lealtad (R-PUNTOS), +1 PV de cripta (R-PUNTOS), Cultista incluido en el fin por locura de otros alineamientos (R-LOCURA-FIN, con juego aleatorio).

## Contraste con el reglamento (rb_flow.txt)
Revisados frase a frase: Fin de partida (disparadores, locura, puntuación por alineamiento, eliminación, desempates), Preparación, Jugabilidad, Añadir/Recuperar/Comprar Influencia, Reclamar, Viajar, Manipular, Asesinar (Agente principal: sin otros Agentes y ≥5 PV, no si Cultista revelado), Sellar/Proteger, Locks, Descartar, Revelar Lealtad. Sin discrepancias salvo la interpretación documentada: «Revelar Lealtad» solo se ofrece cuando tendría éxito (el reglamento permite equivocarse y perder la acción; aquí el motor calcula por el jugador).

## Pendiente de verificar
PV de cartas Mythos/Primarias por fuente, efectos de reclamación carta a carta y reglas del Elder One (solitario): se auditan por lectura contra `data/cards.json`, sin comprobación automática independiente todavía.
