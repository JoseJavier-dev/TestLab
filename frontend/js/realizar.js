
let examenActual = null;
let indiceActual = 0;
let respuestas = [];

// Obtener el archivo desde la URL
const parametros = new URLSearchParams(window.location.search);
const archivo = parametros.get("archivo");

// Elementos HTML
const tituloExamen = document.getElementById("tituloExamen");
const asignaturaExamen = document.getElementById("asignaturaExamen");
const zonaExamen = document.getElementById("zonaExamen");

const progreso = document.getElementById("progreso");
const enunciadoPregunta = document.getElementById("enunciadoPregunta");
const opcionesPregunta = document.getElementById("opcionesPregunta");
const explicacion = document.getElementById("explicacion");

const cuadriculaPreguntas = document.getElementById("cuadriculaPreguntas");

const botonAnterior = document.getElementById("anterior");
const botonSiguiente = document.getElementById("siguiente");
const botonFinalizar = document.getElementById("finalizar");

const resultadoFinal = document.getElementById("resultadoFinal");
const resumenResultado = document.getElementById("resumenResultado");
const botonVolver = document.getElementById("volverBiblioteca");


// Cargar el examen seleccionado
async function cargarExamen() {

    if (!archivo) {
        tituloExamen.textContent = "No se ha seleccionado ningún examen";
        return;
    }

    try {
        const respuesta = await fetch(
            `/api/examenes/${encodeURIComponent(archivo)}`
        );

        if (!respuesta.ok) {
            throw new Error("No se pudo cargar el examen");
        }

        examenActual = await respuesta.json();

        tituloExamen.textContent = examenActual.titulo;
        asignaturaExamen.textContent = examenActual.asignatura;

        // Inicializar todas las respuestas como no contestadas
        respuestas = Array(examenActual.preguntas.length).fill(null);

        zonaExamen.hidden = false;

        mostrarPregunta();
        mostrarCuadricula();

    } catch (error) {
        console.error(error);
        tituloExamen.textContent = "Error al cargar el examen";
    }
}


// Mostrar la pregunta actual
function mostrarPregunta() {

    const pregunta = examenActual.preguntas[indiceActual];
    const respuestaElegida = respuestas[indiceActual];

    progreso.textContent =
        `Pregunta ${indiceActual + 1} de ${examenActual.preguntas.length}`;

    enunciadoPregunta.textContent = pregunta.enunciado;

    opcionesPregunta.innerHTML = "";
    explicacion.textContent = "";

    pregunta.opciones.forEach((opcion, indice) => {

        const boton = document.createElement("button");

        boton.textContent = opcion;
        boton.classList.add("opcion");

        // Si ya se respondió, mostrar la corrección
        if (respuestaElegida !== null) {

            boton.disabled = true;

            if (indice === pregunta.respuestaCorrecta) {
                boton.classList.add("correcta");
            } else if (indice === respuestaElegida) {
                boton.classList.add("incorrecta");
            }

        } else {

            boton.addEventListener("click", () => {
                responderPregunta(indice);
            });

        }

        opcionesPregunta.appendChild(boton);
    });

    // Mostrar explicación cuando ya se ha respondido
    if (respuestaElegida !== null) {

        explicacion.textContent =
            pregunta.explicacion || "No hay explicación disponible.";

    }

    botonAnterior.disabled = indiceActual === 0;

    botonSiguiente.disabled =
        indiceActual === examenActual.preguntas.length - 1;
}


// Registrar la respuesta seleccionada
function responderPregunta(indiceRespuesta) {

    // Evitar responder dos veces la misma pregunta
    if (respuestas[indiceActual] !== null) {
        return;
    }

    respuestas[indiceActual] = indiceRespuesta;

    mostrarPregunta();
    mostrarCuadricula();
}


// Crear la cuadrícula de navegación
function mostrarCuadricula() {

    cuadriculaPreguntas.innerHTML = "";

    respuestas.forEach((respuesta, indice) => {

        const boton = document.createElement("button");

        boton.textContent = indice + 1;
        boton.classList.add("numero-pregunta");

        // Marcar la pregunta actual
        if (indice === indiceActual) {
            boton.classList.add("activa");
        }

        // Determinar si está sin contestar, bien o mal
        if (respuesta === null) {

            boton.classList.add("sin-responder");

        } else {

            const pregunta = examenActual.preguntas[indice];

            if (respuesta === pregunta.respuestaCorrecta) {
                boton.classList.add("correcta");
            } else {
                boton.classList.add("incorrecta");
            }

        }

        boton.addEventListener("click", () => {
            indiceActual = indice;
            mostrarPregunta();
            mostrarCuadricula();
        });

        cuadriculaPreguntas.appendChild(boton);
    });
}


// Navegación entre preguntas
botonAnterior.addEventListener("click", () => {

    if (indiceActual > 0) {
        indiceActual--;
        mostrarPregunta();
        mostrarCuadricula();
    }

});

botonSiguiente.addEventListener("click", () => {

    if (indiceActual < examenActual.preguntas.length - 1) {
        indiceActual++;
        mostrarPregunta();
        mostrarCuadricula();
    }

});


// Finalizar y calcular el resultado
botonFinalizar.addEventListener("click", () => {

    const correctas = respuestas.filter((respuesta, indice) =>
        respuesta === examenActual.preguntas[indice].respuestaCorrecta
    ).length;

    const incorrectas = respuestas.filter((respuesta, indice) =>
        respuesta !== null &&
        respuesta !== examenActual.preguntas[indice].respuestaCorrecta
    ).length;

    const sinResponder = respuestas.filter(
        respuesta => respuesta === null
    ).length;

    zonaExamen.hidden = true;
    resultadoFinal.hidden = false;

const nota = (correctas / respuestas.length) * 10;

resumenResultado.textContent =
    `Correctas: ${correctas} | ` +
    `Incorrectas: ${incorrectas} | ` +
    `Sin responder: ${sinResponder} | ` +
    `Total: ${respuestas.length} | ` +
    `Nota: ${nota.toFixed(2)} / 10`;
});


// Volver a la biblioteca
botonVolver.addEventListener("click", () => {
    window.location.href = "index.html";
});


// Iniciar
cargarExamen();
