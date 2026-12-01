
const formulario = document.getElementById("formularioPrompt");

const resultadoPrompt = document.getElementById("resultadoPrompt");
const textoPrompt = document.getElementById("textoPrompt");
const botonCopiar = document.getElementById("copiarPrompt");
const mensajePrompt = document.getElementById("mensajePrompt");


formulario.addEventListener("submit", evento => {

    evento.preventDefault();

    // Recoger los datos del formulario
    const asignatura = document.getElementById("asignatura").value.trim();
    const tema = document.getElementById("tema").value.trim();
    const cantidad = Number(document.getElementById("cantidad").value);
    const nivel = document.getElementById("nivel").value;

    const incluirExplicaciones =
        document.getElementById("incluirExplicaciones").checked;

    if (!asignatura || !tema || !Number.isInteger(cantidad) ||
        cantidad < 1 || cantidad > 100) {

        alert("Comprueba los datos introducidos.");
        return;
    }

    // Construir el prompt
    const prompt = `
Quiero que actúes como un profesor especializado en la asignatura "${asignatura}".

Genera un examen tipo test siguiendo estas instrucciones:

CONTENIDO:
${tema}

CARACTERÍSTICAS:
- Número de preguntas: ${cantidad}.
- Nivel de dificultad: ${nivel}.
- Cada pregunta tendrá exactamente 4 opciones.
- Solo habrá una respuesta correcta por pregunta.
- Las preguntas deben ser claras y no ambiguas.
- Evita repetir preguntas o evaluar exactamente el mismo concepto varias veces.
- Las opciones incorrectas deben ser plausibles.
- Distribuye las respuestas correctas entre las distintas posiciones.

EXPLICACIONES:
${incluirExplicaciones
    ? "- Incluye una explicación breve de por qué la respuesta correcta lo es."
    : '- El campo "explicacion" debe ser una cadena vacía.'}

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
            "explicacion": "Explicación de la respuesta"
        }
    ]
}

REGLAS DEL JSON:
- El título debe describir el contenido del examen.
- La asignatura debe ser exactamente "${asignatura}".
- Debe haber exactamente ${cantidad} preguntas.
- Los identificadores deben ser enteros únicos y consecutivos desde 1.
- "respuestaCorrecta" debe ser un índice numérico desde 0 hasta 3.
- "explicacion" siempre debe existir y ser un texto.
- No añadas propiedades adicionales.
- Asegúrate de que el JSON pueda importarse directamente en TestLab.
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
