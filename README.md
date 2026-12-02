# TestLab

**Tu biblioteca personal de exámenes tipo test, generados con IA y guardados para siempre.**

> ¿Cansado de pasarle a la IA un PDF que se come 20.000 tokens para hacer un examen, y otros 20.000 para volver a generarlo en el chat... y que luego se te pierda?
>
> Traigo la solución.

TestLab convierte tus apuntes en Markdown limpio, te prepara el prompt exacto para pedir el examen, importa el resultado y lo guarda en tu biblioteca. Lo generas **una vez**, lo practicas **todas las veces que quieras**.

---

## El problema

Estudiar con exámenes generados por IA suele ser un caos:

- Subes un PDF entero y consumes miles de tokens solo en que lo lea.
- Pides el examen y gastas otros tantos en que lo escriba en el chat.
- El examen vive dentro de una conversación: se pierde entre los siguientes mensajes o al acabar la sesión.
- Dos semanas después, el chat se ha perdido o es imposible de encontrar.

## La solución

TestLab separa el proceso en pasos baratos y reutilizables:

1. **Convierte el PDF a Markdown** en local (sin gastar tokens). El texto es mucho más ligero que el PDF original.
2. **Envía ese Markdown una sola vez** al chat de tu IA favorita.
3. **Genera el prompt** con el generador de TestLab. Como el contenido ya está en el chat, el prompt solo dice "usa el Markdown que mandé antes" y el consumo se reduce al mínimo.
4. **Pega el JSON** que te devuelve la IA en TestLab.
5. **Practica** con corrección inmediata, explicaciones y nota final. El examen queda guardado en tu equipo.

---

## Funcionalidades

### Biblioteca de exámenes
- Todos tus exámenes en tarjetas, con título, asignatura y número de preguntas.
- **Modo editar:** cambia el título y la asignatura de cualquier examen.
- **Modo borrar:** elimina exámenes con confirmación.
- No permite títulos duplicados: si importas uno repetido, se renombra automáticamente (`Tema 1 (2)`, `Tema 1 (3)`...).

### Importar exámenes
- Pega el JSON generado por la IA y se valida en el servidor: título, asignatura, IDs únicos, mínimo de dos opciones, respuesta correcta válida, etc.
- Si algo está mal, el mensaje de error te dice exactamente qué.

### Realizar un examen
- Una pregunta cada vez, con **corrección instantánea**: la respuesta correcta se marca en verde y la elegida (si falla) en rojo.
- **Explicación breve** de cada respuesta tras contestar.
- **Cuadrícula de preguntas** siempre visible a la derecha para saltar a cualquiera y ver de un vistazo cuáles llevas bien, mal o sin responder.
- Botones Anterior / Siguiente juntos para navegar rápido.

### Resultados con nota configurable
- Nota final destacada, con el recuento de correctas, incorrectas, sin responder y total.
- **Descuento por incorrectas y por no contestadas**, ajustable en tiempo real:
  - *Fracción de pregunta:* `0.25` resta un cuarto de acierto por fallo.
  - *Puntos de nota:* el descuento se resta directamente de la nota sobre 10.
- La nota se recalcula al instante al cambiar cualquier valor.

### Generador de prompts
- Rellenas asignatura y número de preguntas, y obtienes un prompt listo para copiar.
- La asignatura se **autocompleta** con las que ya tienes en la biblioteca.
- El campo de contenido es opcional: déjalo vacío si ya enviaste el Markdown al chat.
- El prompt fuerza a la IA a devolver únicamente un JSON compatible con TestLab.

### Conversor de PDF a Markdown
- Sube un PDF y obtén su contenido en Markdown.
- Copia el resultado o descárgalo como `.md`.
- La conversión se hace en local con PyMuPDF.

---

## Cómo se usa (flujo completo)

1. Abre **Convertir PDF a Markdown**, sube tus apuntes y copia el resultado.
2. Pégalo **una vez** en el chat de tu IA.
3. Abre **Generador de prompts**, elige asignatura y número de preguntas, y copia el prompt.
4. Pega el prompt en el mismo chat. La IA devuelve un JSON.
5. En la página principal, pega el JSON en **Importar examen JSON** y pulsa **Añadir examen**.
6. Haz clic en la tarjeta del examen y a practicar.

---

## Formato del examen (JSON)

```json
{
    "titulo": "Título descriptivo del examen",
    "asignatura": "Bases de Datos",
    "preguntas": [
        {
            "id": 1,
            "enunciado": "Texto de la pregunta",
            "opciones": [
                "Opción A",
                "Opción B",
                "Opción C",
                "Opción D"
            ],
            "respuestaCorrecta": 0,
            "explicacion": "Explicación corta de la respuesta"
        }
    ]
}
```

- `id`: entero positivo, único dentro del examen.
- `opciones`: al menos dos textos no vacíos (el generador pide cuatro).
- `respuestaCorrecta`: índice de la opción correcta, empezando en 0.
- `explicacion`: texto opcional; puede ir vacío.

---

## Descarga (Windows)

No necesitas instalar Python ni clonar nada.

1. Ve a [**Releases**](../../releases/latest) y descarga `TestLab.rar`.
2. Descomprímelo y abre `TestLab.exe`.
3. Haz doble clic. Se abrirá el navegador con TestLab en `http://127.0.0.1:8000`.
4. Si cierras la pestaña y pasa 1 minuto, el servidor se cierra solo.

Tus exámenes se guardan en una carpeta `examenes/` que se crea junto al `.exe`. Si quieres hacer una copia de seguridad o moverlos a otro equipo, basta con copiar esa carpeta.

> **Aviso de Windows:** como el ejecutable no está firmado, SmartScreen puede mostrar "Windows protegió su PC". Pulsa **Más información** y después **Ejecutar de todas formas**. Algunos antivirus también pueden marcar falsos positivos en ejecutables creados con PyInstaller; el código completo está en este repositorio para que lo revises.

---

## Ejecutar desde el código (desarrolladores)

### Requisitos
- Python 3.10 o superior

### Pasos

```bash
# 1. Clona el repositorio
git clone <url-del-repositorio>
cd TestMaker

# 2. Crea y activa un entorno virtual
python -m venv .venv

# Windows (PowerShell)
.venv\Scripts\Activate.ps1
# Linux / macOS
source .venv/bin/activate

# 3. Instala las dependencias
pip install fastapi uvicorn python-multipart pymupdf

# 4. Arranca el servidor desde la carpeta backend
cd backend
uvicorn main:app --reload
```

Abre **http://127.0.0.1:8000** en el navegador.

---

## Estructura del proyecto

```
TestMaker/
├── backend/
│   ├── main.py              # API FastAPI y servidor de archivos estáticos
│   └── launcher.py          # Arranca el servidor y abre el navegador (ejecutable)
├── frontend/
│   ├── index.html           # Biblioteca e importación
│   ├── realizar.html        # Realizar examen y resultados
│   ├── promptgenerator.html # Generador de prompts
│   ├── markitdown.html      # Conversor PDF a Markdown
│   ├── css/
│   │   └── estilo.css
│   └── js/
│       ├── app.js
│       ├── realizar.js
│       ├── promptgenerator.js
│       └── markitdown.js
└── examenes/                # Tus exámenes (un .json por examen, se crea solo)
```

## API

| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/api/examenes` | Lista los exámenes guardados |
| `POST` | `/api/examenes` | Valida e importa un examen |
| `GET` | `/api/examenes/{archivo}` | Devuelve un examen completo |
| `PUT` | `/api/examenes/{archivo}` | Edita título y asignatura |
| `DELETE` | `/api/examenes/{archivo}` | Elimina un examen |
| `POST` | `/api/convertir-pdf` | Convierte un PDF a Markdown |

## Tecnologías

- **Backend:** Python, FastAPI, PyMuPDF
- **Frontend:** HTML, CSS y JavaScript puro, sin frameworks ni dependencias

## Privacidad

Todo funciona en local. Tus apuntes y tus exámenes no salen de tu equipo: se guardan como archivos JSON en la carpeta `examenes/`. Lo único que compartes con la IA es lo que tú decides pegar en el chat.

 
