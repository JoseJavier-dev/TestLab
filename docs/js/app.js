
const listaTests = document.getElementById("listaTests");
const btnImportar = document.getElementById("btnImportar");
const campoJSON = document.getElementById("importjson");
const mensajeImportacion = document.getElementById("mensajeImportacion");

let modoEdicion = false;
let modoBorrado = false;

const btnEditarBiblioteca = document.getElementById("btnEditarBiblioteca");
const btnBorrarBiblioteca = document.getElementById("btnBorrarBiblioteca");

function actualizarBotonesModo() {
    btnEditarBiblioteca.textContent = modoEdicion ? "Terminar edición" : "Editar";
    btnBorrarBiblioteca.textContent = modoBorrado ? "Terminar borrado" : "Borrar";
}

btnEditarBiblioteca.addEventListener("click", () => {
    modoEdicion = !modoEdicion;
    if (modoEdicion) modoBorrado = false;

    actualizarBotonesModo();
    cargarExamenes();
});

btnBorrarBiblioteca.addEventListener("click", () => {
    modoBorrado = !modoBorrado;
    if (modoBorrado) modoEdicion = false;

    actualizarBotonesModo();
    cargarExamenes();
});


// Cargar los exámenes guardados en localStorage
function cargarExamenes() {
    try {
        const examenes = obtenerExamenes();

        listaTests.innerHTML = "";

        if (examenes.length === 0) {
            listaTests.textContent = "Todavía no tienes exámenes guardados.";
            return;
        }

        examenes.forEach(examen => {
            const tarjeta = document.createElement("article");
            tarjeta.classList.add("tarjeta-examen");

            tarjeta.addEventListener("click", () => {
                if (modoEdicion || modoBorrado) return;

                window.location.href =
                    `realizar.html?id=${encodeURIComponent(examen.id)}`;
            });

            const titulo = document.createElement("h3");
            titulo.textContent = examen.titulo;

            const asignatura = document.createElement("p");
            asignatura.textContent = `Asignatura: ${examen.asignatura}`;

            const preguntas = document.createElement("p");
            preguntas.textContent =
                `Preguntas: ${examen.preguntas.length}`;

            tarjeta.appendChild(titulo);
            tarjeta.appendChild(asignatura);
            tarjeta.appendChild(preguntas);


            // Botón para eliminar el examen
            const botonEliminar = document.createElement("button");

            botonEliminar.textContent = "Eliminar";
            botonEliminar.classList.add("boton-eliminar");
            botonEliminar.hidden = !modoBorrado;

            botonEliminar.addEventListener("click", evento => {
                evento.stopPropagation();

                const confirmar = confirm(
                    `¿Seguro que quieres eliminar "${examen.titulo}"?`
                );

                if (!confirmar) return;

                eliminarExamen(examen.id);
                cargarExamenes();
            });

            tarjeta.appendChild(botonEliminar);


            // Campos para editar el examen
            const camposEdicion = document.createElement("div");
            camposEdicion.classList.add("campos-edicion");

            const inputTitulo = document.createElement("input");
            inputTitulo.type = "text";
            inputTitulo.value = examen.titulo;
            inputTitulo.placeholder = "Título";

            const inputAsignatura = document.createElement("input");
            inputAsignatura.type = "text";
            inputAsignatura.value = examen.asignatura;
            inputAsignatura.placeholder = "Asignatura";

            const botonGuardar = document.createElement("button");
            botonGuardar.textContent = "Guardar";

            camposEdicion.appendChild(inputTitulo);
            camposEdicion.appendChild(inputAsignatura);
            camposEdicion.appendChild(botonGuardar);

            tarjeta.appendChild(camposEdicion);

            camposEdicion.hidden = !modoEdicion;

            camposEdicion.addEventListener("click", evento => {
                evento.stopPropagation();
            });

            botonGuardar.addEventListener("click", evento => {
                evento.stopPropagation();

                const nuevoTitulo = inputTitulo.value.trim();
                const nuevaAsignatura = inputAsignatura.value.trim();

                if (!nuevoTitulo || !nuevaAsignatura) {
                    alert("El título y la asignatura son obligatorios");
                    return;
                }

                actualizarExamen(
                    examen.id,
                    nuevoTitulo,
                    nuevaAsignatura
                );

                alert("Examen actualizado correctamente");
                cargarExamenes();
            });

            listaTests.appendChild(tarjeta);
        });

    } catch (error) {
        console.error("Error:", error);
        listaTests.textContent = "Error al cargar los exámenes.";
    }
}


// Generar un título que no esté repetido
function generarTituloUnico(titulo) {
    const examenes = obtenerExamenes();

    const titulos = examenes.map(examen => examen.titulo);

    if (!titulos.includes(titulo)) {
        return titulo;
    }

    let numero = 2;

    while (titulos.includes(`${titulo} ${numero}`)) {
        numero++;
    }

    return `${titulo} ${numero}`;
}


// Importar un examen JSON
function importarExamen() {
    mensajeImportacion.textContent = "";

    try {
        const examen = JSON.parse(campoJSON.value);

        // Validar la estructura básica
        if (
            !examen.titulo ||
            !examen.asignatura ||
            !Array.isArray(examen.preguntas) ||
            examen.preguntas.length === 0
        ) {
            throw new Error("El JSON no tiene la estructura de un examen válida.");
        }

        // Comprobar que las preguntas tienen los campos necesarios
        const preguntasValidas = examen.preguntas.every(pregunta =>
            pregunta.id !== undefined &&
            pregunta.enunciado &&
            Array.isArray(pregunta.opciones) &&
            pregunta.opciones.length >= 2 &&
            Number.isInteger(pregunta.respuestaCorrecta) &&
            pregunta.respuestaCorrecta >= 0 &&
            pregunta.respuestaCorrecta < pregunta.opciones.length &&
            typeof pregunta.explicacion === "string"
        );

        if (!preguntasValidas) {
            throw new Error("Una o varias preguntas tienen un formato incorrecto.");
        }

        // Crear una copia y asignar identificador local
        const nuevoExamen = {
            ...examen,
            id: crypto.randomUUID(),
            titulo: generarTituloUnico(examen.titulo.trim()),
            asignatura: examen.asignatura.trim()
        };

        agregarExamen(nuevoExamen);

        mensajeImportacion.textContent =
            `Examen "${nuevoExamen.titulo}" importado correctamente.`;

        mensajeImportacion.style.color = "green";

        campoJSON.value = "";

        cargarExamenes();

    } catch (error) {
        console.error("Error al importar:", error);

        mensajeImportacion.textContent =
            error instanceof SyntaxError
                ? "El JSON no tiene un formato válido."
                : error.message;

        mensajeImportacion.style.color = "red";
    }
}


// Conectar el botón con la función
btnImportar.addEventListener("click", importarExamen);
function inicializarExamenDemo() {

    // Si ya existe almacenamiento, no hacemos nada
    if (localStorage.getItem(CLAVE_EXAMENES) !== null) {
        return;
    }

    const examenDemo = {
        id: crypto.randomUUID(),
"titulo": "Examen de ejemplo - Cultura general",
    "asignatura": "Cultura",
    "preguntas": [
        {
            "id": 1,
            "enunciado": "¿Cuál es el planeta más grande del sistema solar?",
            "opciones": [
                "Saturno",
                "Júpiter",
                "Neptuno",
                "Marte"
            ],
            "respuestaCorrecta": 1,
            "explicacion": "Júpiter es el planeta más grande del sistema solar, con un diámetro aproximado de 143.000 kilómetros."
        },
        {
            "id": 2,
            "enunciado": "¿Quién escribió Don Quijote de la Mancha?",
            "opciones": [
                "Federico García Lorca",
                "Lope de Vega",
                "Miguel de Cervantes",
                "Francisco de Quevedo"
            ],
            "respuestaCorrecta": 2,
            "explicacion": "Miguel de Cervantes publicó la primera parte de Don Quijote de la Mancha en 1605."
        },
        {
            "id": 3,
            "enunciado": "¿Cuál es el río más largo de África?",
            "opciones": [
                "Congo",
                "Níger",
                "Zambeze",
                "Nilo"
            ],
            "respuestaCorrecta": 3,
            "explicacion": "El Nilo es considerado tradicionalmente el río más largo de África y uno de los más largos del mundo."
        },
        {
            "id": 4,
            "enunciado": "¿En qué continente se encuentra Japón?",
            "opciones": [
                "Europa",
                "Asia",
                "Oceanía",
                "América"
            ],
            "respuestaCorrecta": 1,
            "explicacion": "Japón es un país insular situado en Asia oriental, en el océano Pacífico."
        },
        {
            "id": 5,
            "enunciado": "¿Cuántos lados tiene un hexágono?",
            "opciones": [
                "Cinco",
                "Seis",
                "Siete",
                "Ocho"
            ],
            "respuestaCorrecta": 1,
            "explicacion": "Un hexágono es un polígono formado por seis lados y seis ángulos."
        },
        {
            "id": 6,
            "enunciado": "¿Qué gas absorben principalmente las plantas durante la fotosíntesis?",
            "opciones": [
                "Oxígeno",
                "Nitrógeno",
                "Dióxido de carbono",
                "Hidrógeno"
            ],
            "respuestaCorrecta": 2,
            "explicacion": "Las plantas absorben dióxido de carbono y utilizan su carbono para producir materia orgánica durante la fotosíntesis."
        },
        {
            "id": 7,
            "enunciado": "¿En qué año llegó el ser humano por primera vez a la Luna?",
            "opciones": [
                "1965",
                "1969",
                "1972",
                "1975"
            ],
            "respuestaCorrecta": 1,
            "explicacion": "La misión Apolo 11 consiguió que Neil Armstrong y Buzz Aldrin caminaran sobre la Luna en julio de 1969."
        },
        {
            "id": 8,
            "enunciado": "¿Cuál es el metal cuyo símbolo químico es Au?",
            "opciones": [
                "Plata",
                "Aluminio",
                "Cobre",
                "Oro"
            ],
            "respuestaCorrecta": 3,
            "explicacion": "El símbolo Au procede del término latino aurum, que significa oro."
        },
        {
            "id": 9,
            "enunciado": "¿Quién pintó la Mona Lisa?",
            "opciones": [
                "Vincent van Gogh",
                "Pablo Picasso",
                "Leonardo da Vinci",
                "Salvador Dalí"
            ],
            "respuestaCorrecta": 2,
            "explicacion": "Leonardo da Vinci pintó la Mona Lisa, también conocida como La Gioconda, durante el Renacimiento."
        },
        {
            "id": 10,
            "enunciado": "¿Cuál es el idioma con mayor número de hablantes nativos del mundo?",
            "opciones": [
                "Inglés",
                "Español",
                "Hindi",
                "Chino mandarín"
            ],
            "respuestaCorrecta": 3,
            "explicacion": "El chino mandarín es el idioma con mayor número de hablantes nativos del mundo."
        }
    ]

    };

    // Guardar el examen de demostración
    guardarExamenes([examenDemo]);
}


// Inicializar la demo si es la primera visita
inicializarExamenDemo();

// Cargar la biblioteca al abrir la página
cargarExamenes();



 