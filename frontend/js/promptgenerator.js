
const formulario = document.getElementById("formularioPrompt");

const resultadoPrompt = document.getElementById("resultadoPrompt");
const textoPrompt = document.getElementById("textoPrompt");
const botonCopiar = document.getElementById("copiarPrompt");
const mensajePrompt = document.getElementById("mensajePrompt");

const campoAsignatura = document.getElementById("asignatura");
const botonGenerar = formulario.querySelector('button[type="submit"]');

// Comprobar si se puede habilitar el botón
function comprobarAsignatura() {
    botonGenerar.disabled = campoAsignatura.value.trim() === "";
}

// Comprobar cada vez que cambia el contenido
campoAsignatura.addEventListener("input", comprobarAsignatura);

// Estado inicial del botón
comprobarAsignatura();

formulario.addEventListener("submit", evento => {

    evento.preventDefault();

    // Recoger los datos del formulario
    const asignatura = document.getElementById("asignatura").value.trim();
    const tema = document.getElementById("tema").value.trim();
    const cantidad = Number(document.getElementById("cantidad").value);

    if (!asignatura || !Number.isInteger(cantidad) ||
        cantidad < 1 || cantidad > 100) {

        alert("Comprueba los datos introducidos.");
        return;
    }

    // Si el tema está vacío, se asume que el contenido ya se envió antes
    const contenido = tema || "El markdown que mandé antes.";

    // Construir el prompt
    const prompt = `
Genera un examen tipo test siguiendo estas instrucciones:

CONTENIDO:
${contenido}

CARACTERÍSTICAS:
- En una burbuja de código para ser copiado en un click.      
- Número de preguntas: ${cantidad}.
- La respuesta correcta no siempre será la más larga.
- Cada pregunta tendrá exactamente 4 opciones.
- Solo habrá una respuesta correcta por pregunta.
- Las preguntas deben ser claras y no ambiguas.
- Las opciones incorrectas deben ser plausibles.
- Distribuye las respuestas correctas entre las distintas posiciones.

EXPLICACIONES:
- Incluye una explicación breve de por qué la respuesta correcta lo es.

FORMATO DE RESPUESTA:

Devuelve exclusivamente un JSON válido, sin bloques Markdown,
sin introducciones y sin comentarios adicionales.

Utiliza exactamente esta estructura:

{
    "titulo": "Título descriptivo del examen",
    "asignatura": "${asignatura}",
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

REGLAS DEL JSON:
- Debe haber exactamente ${cantidad} preguntas.
- Los identificadores deben ser enteros únicos y consecutivos desde 1.
- "respuestaCorrecta" debe ser un índice numérico de 0 a 3.
- No añadas propiedades adicionales.
`.trim();

    textoPrompt.value = prompt;
    resultadoPrompt.hidden = false;
    mensajePrompt.textContent = "";

});


// Copiar el prompt generado
botonCopiar.addEventListener("click", async () => {

    try {

        await navigator.clipboard.writeText(textoPrompt.value);

        mensajePrompt.textContent = "Prompt copiado correctamente.";

    } catch (error) {

        console.error(error);
        mensajePrompt.textContent = "No se pudo copiar el prompt.";

    }

});
// Autocompletar la asignatura con las que ya existen en la biblioteca
async function cargarAsignaturas() {

    const lista = document.getElementById("listaAsignaturas");

    try {
        const respuesta = await fetch("/api/examenes");

        if (!respuesta.ok) {
            return;
        }

        const examenes = await respuesta.json();

        // Asignaturas únicas (sin distinguir mayúsculas), ordenadas alfabéticamente
        const unicas = new Map();

        examenes.forEach(examen => {
            const nombre = (examen.asignatura || "").trim();

            if (nombre && !unicas.has(nombre.toLowerCase())) {
                unicas.set(nombre.toLowerCase(), nombre);
            }
        });

        [...unicas.values()]
            .sort((a, b) => a.localeCompare(b, "es"))
            .forEach(nombre => {
                const opcion = document.createElement("option");
                opcion.value = nombre;
                lista.appendChild(opcion);
            });

    } catch (error) {
        console.error("No se pudieron cargar las asignaturas:", error);
    }
}

cargarAsignaturas();
