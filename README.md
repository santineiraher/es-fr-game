# Verbos ES → FR · Presente de indicativo

Aplicación web estática (HTML + JS + CSS, sin build) para aprender los 100 verbos más usados en presente de indicativo del francés, pensada para hispanohablantes (especialmente Colombia).

Incluye:

- **Flashcards** español → francés con volteo.
- **Lista** filtrable de los 100 verbos.
- **Referencia**: tabla completa con las 6 personas conjugadas.
- **Juego**: 18 niveles progresivos con racha y desbloqueo.
- **Repaso (SRS)**: algoritmo de repaso espaciado (Leitner 5+1 cajas) que recuerda tus errores por verbo + persona y te muestra justo lo que estás a punto de olvidar.
- **Progreso**: dashboard con tu top-10 de verbos más difíciles.
- **PWA**: instalable como app en Android / iOS, funciona offline.

---

## Probar localmente

El service worker no funciona con `file://`, así que sírvelo por HTTP:

```bash
# opción 1: Python (preinstalado en muchas máquinas)
python -m http.server 8000

# opción 2: Node
npx serve .
```

Luego abre `http://localhost:8000/` (Python) o el puerto que indique `serve`.

---

## Cómo se usa el repaso espaciado

Cada par **verbo + persona** (ej. `parler|nous`) progresa por 6 cajas:

| Caja | Intervalo si aciertas |
|------|-----------------------|
| 0 (nuevo / fallado) | 10 minutos |
| 1 | 1 día |
| 2 | 3 días |
| 3 | 7 días |
| 4 | 16 días |
| 5 (dominado) | 35 días |

Al fallar, el ítem vuelve a la caja 0 y reaparece en 1 minuto, sumando 1 al contador de errores. Tus respuestas en el modo **Juego** también alimentan el SRS, así que practicar de cualquier modo cuenta.

El progreso vive en `localStorage` (`verbos_srs_v1`). Puedes **exportarlo** a un JSON e **importarlo** en otro navegador desde el panel de Repaso.

---

## Instalar como app en el celular

Una vez publicado en HTTPS (ver siguiente sección):

### Android (Chrome / Edge / Samsung Internet)

1. Abre la URL del juego.
2. Aparece un banner "Instalar app" o un ícono en la barra. Tócalo.
3. (Alternativa) Menú ⋮ → "Agregar a pantalla de inicio" / "Instalar aplicación".
4. Listo: ícono ES→FR en el launcher, abre sin barra de navegador y funciona sin internet.

### iPhone / iPad (Safari)

1. Abre la URL en **Safari** (no Chrome — en iOS solo Safari instala PWAs).
2. Toca el botón **Compartir** (cuadrado con flecha hacia arriba).
3. Desliza hacia abajo y elige **"Agregar a pantalla de inicio"**.
4. Confirma el nombre y toca **Agregar**.

---

## Publicar en GitHub Pages

Esta app es 100% estática, así que basta con publicar el directorio en GitHub Pages para tener URL pública y HTTPS gratis (requisito de la PWA).

### Pasos

1. Crear un repositorio nuevo en GitHub (https://github.com/new) con el nombre que quieras, por ejemplo `es-fr-game`. Déjalo **público** y sin README/license/.gitignore (para no chocar con el repo local).

2. Desde la carpeta del proyecto:

   ```bash
   git add .
   git commit -m "Verbos ES->FR con SRS y PWA"
   git branch -M main
   git remote add origin https://github.com/<TU-USUARIO>/es-fr-game.git
   git push -u origin main
   ```

3. En GitHub: **Settings → Pages**. En "Source", elegir **Deploy from a branch**, rama `main`, carpeta `/ (root)`. Guardar.

4. Espera 1–2 minutos. El sitio queda en:

   ```
   https://<TU-USUARIO>.github.io/es-fr-game/
   ```

5. Comparte ese link. Quien lo abra en celular y le dé "Instalar" tendrá la app.

### Tips de despliegue

- Todas las rutas en la app son **relativas** (`./js/...`, `manifest.webmanifest`, etc.) y `start_url` en el manifest es `./`, así que GitHub Pages bajo subpath (`/es-fr-game/`) **no requiere cambios**.
- Cuando cambies código, hace falta **incrementar `CACHE_NAME`** en `service-worker.js` (de `verbos-es-fr-v1` a `-v2`, etc.) para que los clientes recojan la versión nueva sin tener que limpiar caché manualmente.

---

## Estructura

```
.
├── index.html              # UI + estilos + bootstrap
├── manifest.webmanifest    # metadata PWA
├── service-worker.js       # cache offline
├── icons/                  # icon-192, icon-512, icon-maskable-512
├── tools/
│   └── make-icons.ps1      # regenerar iconos (PowerShell + System.Drawing)
└── js/
    ├── conjugate.js        # motor de présent (irregulares + reglas)
    ├── verbs-data.js       # los 100 verbos + cloze patches
    ├── srs.js              # repaso espaciado (Leitner)
    ├── flashcards.js       # tarjetas y lista
    └── game.js             # niveles, juego, repaso, progreso, referencia
```

---

## Añadir verbos o frases con hueco

Edita [`js/verbs-data.js`](js/verbs-data.js):

- **`VERBOS_RAW_VERBS`**: añade un objeto `{ es: "...", fr: "...", group: "regular_er|regular_re|regular_ir|irregular" }`.
- **`VERBOS_CLOZE_PATCH`**: añade `{ fr: "verbo_infinitivo", person: "je|tu|il|nous|vous|ils", sentence: "Je ____ ..." }` para crear ejercicios de hueco.

Para verbos irregulares cuya conjugación no derive del grupo, añádelos al diccionario `IRREGULAR_PRESENT` de [`js/conjugate.js`](js/conjugate.js).

---

## Regenerar iconos

Si quieres cambiar el diseño de los iconos:

```powershell
powershell -ExecutionPolicy Bypass -File tools/make-icons.ps1
```

Edita `tools/make-icons.ps1` (colores, tipografía, textos) y vuelve a ejecutarlo. Sobreescribe los PNG en `icons/`.

---

## Licencia

Uso personal y educativo. Si lo publicas, mantén la atribución del repositorio.
