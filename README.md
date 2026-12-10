# Cthulhu: Dark Providence — versión digital

Digitalización del mod de Steam Workshop (PapaVlad) con tablero 3D (Three.js), motor de reglas, IA con autoaprendizaje (fácil / medio / difícil) y modo solitario (Elder One).

- `src/` motor por módulos (`build.py` → `dist/engine.js`), `src/ai.js` IA (política softmax + REINFORCE)
- `weights/` pesos entrenados; `web/` aplicación (abrir `web/index.html` con un servidor estático)
- `test/` pruebas aleatorias, invariantes, auditoría y entrenamiento (`node test/train.js`)
- Las texturas originales del mod no se incluyen (el zip de máxima calidad las lleva); `mkassets.py` regenera `web/img/` desde ellas.
