# ¿Qué pedimos? 🐼

Es la web app para votar los platos de la cena de amigos en **Pandas**.

- **Tus amigos:** entran con su nombre y votan hasta 7 platos. También eligen cómo quieren el picante, anotan restricciones, agregan platos del menú completo y chatean.
- **Cierre de la votación:** viernes 11 de diciembre a las 12:00 (Guatemala).
- **El organizador:** ve un Reporte detallado.

**Tecnologías:** HTML, CSS y JS sin framework ni compilación. Usa Firebase Hosting, Firestore y Firebase Auth en modo anónimo. Se puede instalar en el teléfono como app (PWA).

---

## Estructura

```
que-pedimos/
├─ public/                  ← lo que se publica
│  ├─ index.html            ← la app completa (UI + lógica)
│  ├─ firebase-app.js       ← conexión a Firebase  ⚠ pegar firebaseConfig aquí
│  ├─ menu.json             ← menú completo (items) + platos elegidos (sel)
│  ├─ splash-bg.jpg         ← imagen del splash
│  ├─ manifest.webmanifest, sw.js, icon-192.png, icon-512.png  ← PWA
├─ firestore.rules          ← seguridad de la base de datos (cierre, validación, sin borrar)
├─ firestore.indexes.json
├─ firebase.json            ← config de Hosting / Firestore / emuladores
├─ .firebaserc              ← id del proyecto  ⚠ cambiar TU_PROYECTO_ID
├─ .github/workflows/deploy.yml  ← deploy automático al hacer push a main
└─ package.json             ← scripts: npm run dev / npm run deploy
```

---

## 1. Crear el proyecto en Firebase

1. Entra a https://console.firebase.google.com, toca **Agregar proyecto** y ponle de nombre `que-pedimos`.
2. Activa la base de datos: **Compilación → Firestore Database → Crear base de datos**, en modo producción y con la ubicación `nam5`.
3. Activa el inicio de sesión anónimo: **Compilación → Authentication → Comenzar → Método de inicio de sesión → Anónimo → Habilitar**.
4. Registra la app web: **⚙ Configuración del proyecto → Tus apps → `</>`**. Copia el `firebaseConfig`.

## 2. Configurar el repo

1. Pega el `firebaseConfig` en `public/firebase-app.js`. Puedes subirlo a GitHub sin problema, porque no es secreto: lo que protege los datos son las reglas.
2. En `.firebaserc`, cambia `TU_PROYECTO_ID` por el id de tu proyecto, por ejemplo `que-pedimos-1a2b3`.

## 3. Correr y publicar desde VS Code

```bash
npm install            # instala firebase-tools localmente
npx firebase login
npm run dev            # http://localhost:5000  (usa tu Firestore real)
npm run deploy         # publica la app + las reglas
```

El link queda así: `https://TU_PROYECTO_ID.web.app`.

## 4. Deploy automático con GitHub (opcional)

Con esto, cada `git push` a `main` publica la app sola.

1. En la consola de Google Cloud de tu proyecto, ve a **IAM → Cuentas de servicio → Crear cuenta de servicio** y dale los roles:
   - **Firebase Hosting Admin**
   - **Firebase Rules Admin**
   - **Service Account User**
2. En esa cuenta, ve a **Claves → Agregar clave → JSON**. Se descarga un archivo.
3. En GitHub, ve a **Settings → Secrets and variables → Actions** y crea dos secretos:
   - `FIREBASE_PROJECT_ID`: el id del proyecto.
   - `FIREBASE_SERVICE_ACCOUNT`: el contenido completo del JSON.
4. Haz push a `main`. El workflow `.github/workflows/deploy.yml` hace el resto.

⚠ Nunca subas el JSON de la cuenta de servicio al repo; el `.gitignore` ya excluye `sa.json`.

---

## Cómo funciona

| | |
|---|---|
| **Entrar** | Splash de Pandas: la persona escribe su nombre y Firebase le da un id anónimo que el teléfono recuerda. |
| **Votar** | Hasta 7 platos de la selección (`sel` en `menu.json`). Cada quien puede cambiar sus votos hasta el cierre. |
| **Picante y restricciones** | Normal, suave o sin picante, más un texto libre para alergias o restricciones. |
| **Menú completo** | Modal por categorías para agregar platos que no están en la selección. |
| **Resultados** | Ranking en vivo, visible para todos. |
| **Chat** | Burbuja verde abajo a la derecha. |
| **Reporte** | Toca el **plato** del encabezado y escribe el PIN **2512**. |

### Reglas de seguridad (`firestore.rules`)
- Cada persona solo puede escribir **su propio** voto y sus propios mensajes.
- **Nadie puede borrar** votos ni mensajes.
- **Después del viernes 11 a las 12:00** no se aceptan votos. Esto lo controla el servidor, no el reloj del teléfono.
- Los votos se validan: nombre de hasta 40 letras, máximo 7 platos, picante válido y restricción de hasta 120 caracteres.

---

## Cambios comunes

| Quiero… | Dónde |
|---|---|
| Cambiar los platos que salen para votar | `public/menu.json` → lista `sel` |
| Agregar o renombrar un plato del menú | `public/menu.json` → `items` |
| Cambiar la fecha de cierre | `public/index.html` (`CLOSE`) **y** `firestore.rules` (`votingOpen`, en milisegundos) |
| Cambiar el máximo de votos | `public/index.html` (`MAX`) **y** `firestore.rules` (`picks.size() <= 7`) |
| Cambiar el PIN | `public/index.html` (`PIN_H` es un hash: genéralo con la función `pinHash`) |
| Cambiar la imagen del splash | reemplaza `public/splash-bg.jpg` (vertical, proporción 9:16) |

Después de cualquier cambio: `npm run deploy`, o `git push` si activaste el deploy automático.

> Si cambias archivos de `public/`, sube la versión de caché en `public/sw.js` (`quepedimos-v2` → `v3`) para que los teléfonos que instalaron la app tomen los cambios enseguida.

## Bueno saber
- **Personas repetidas:** si alguien borra los datos del navegador o usa otro teléfono, entra como persona nueva. En el Reporte se nota si alguien quedó duplicado.
- **El PIN solo esconde el botón del Reporte;** no protege datos. Todos los votos son visibles en Resultados.
- **El plan gratuito de Firebase (Spark)** alcanza de sobra para un grupo de 20 a 30 personas.
