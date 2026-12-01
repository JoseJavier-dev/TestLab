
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
    if (modoEdicion) modoBorrado = false;   // los dos modos son excluyentes

    actualizarBotonesModo();
    cargarExamenes();
});

btnBorrarBiblioteca.addEventListener("click", () => {
    modoBorrado = !modoBorrado;
    if (modoBorrado) modoEdicion = false;

    actualizarBotonesModo();
    cargarExamenes();
});
// Cargar los exámenes guardados
async function cargarExamenes() {
    try {
        const respuesta = await fetch("/api/examenes");

        if (!respuesta.ok) {
            throw new Error("No se pudieron cargar los exámenes");
        }

        const examenes = await respuesta.json();

        listaTests.innerHTML = "";

        if (examenes.length === 0) {
            listaTests.textContent = "Todavía no tienes exámenes guardados.";
            return;
        }

        examenes.forEach(examen => {
            const tarjeta = document.createElement("article");
            tarjeta.classList.add("tarjeta-examen");

tarjeta.addEventListener("click", () => {
    if (modoEdicion || modoBorrado) {
        return;
    }

    window.location.href =
        `realizar.html?archivo=${encodeURIComponent(examen.archivo)}`;
});
            const titulo = document.createElement("h3");
            titulo.textContent = examen.titulo;

            const asignatura = document.createElement("p");
            asignatura.textContent = `Asignatura: ${examen.asignatura}`;

            const preguntas = document.createElement("p");
            preguntas.textContent = `Preguntas: ${examen.preguntas}`;

            tarjeta.appendChild(titulo);
            tarjeta.appendChild(asignatura);
            tarjeta.appendChild(preguntas);

// Botón para eliminar el examen
const botonEliminar = document.createElement("button");

botonEliminar.textContent = "Eliminar";
botonEliminar.classList.add("boton-eliminar");
botonEliminar.hidden = !modoBorrado;
botonEliminar.addEventListener("click", async (evento) => {

    // Evitar que el clic abra el examen
    evento.stopPropagation();

    const confirmar = confirm(
        `¿Seguro que quieres eliminar "${examen.titulo}"?`
    );

    if (!confirmar) {
        return;
    }

    try {
        const respuesta = await fetch(
            `/api/examenes/${encodeURIComponent(examen.archivo)}`,
            {
                method: "DELETE"
            }
        );

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(resultado.detail || "No se pudo eliminar");
        }

        // Actualizar la biblioteca
        cargarExamenes();

    } catch (error) {
        alert(error.message);
    }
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

        // Mostrar los campos solo durante la edición
        camposEdicion.hidden = !modoEdicion;

        // Evitar que los clics en los campos abran el examen
        camposEdicion.addEventListener("click", evento => {
            evento.stopPropagation();
        });

        botonGuardar.addEventListener("click", async evento => {

            evento.stopPropagation();

            const nuevosDatos = {
                titulo: inputTitulo.value.trim(),
                asignatura: inputAsignatura.value.trim()
            };

            if (!nuevosDatos.titulo || !nuevosDatos.asignatura) {
                alert("El título y la asignatura son obligatorios");
                return;
            }

            try {
                const respuesta = await fetch(
                    `/api/examenes/${encodeURIComponent(examen.archivo)}`,
                    {
                        method: "PUT",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify(nuevosDatos)
                    }
                );

                const resultado = await respuesta.json();

                if (!respuesta.ok) {
                    throw new Error(resultado.detail || "No se pudo guardar");
                }

                alert("Examen actualizado correctamente");
                cargarExamenes();

            } catch (error) {
                alert(error.message);
            }
        });


            listaTests.appendChild(tarjeta);
        });

    } catch (error) {
        console.error("Error:", error);
        listaTests.textContent = "Error al cargar los exámenes.";
    }
}


// Importar un examen JSON
async function importarExamen() {
    mensajeImportacion.textContent = "";

    try {
        // Convertir el texto del cuadro a un objeto JSON
        const examen = JSON.parse(campoJSON.value);

        // Enviar el examen al backend
        const respuesta = await fetch("/api/examenes", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(examen)
        });

        const resultado = await respuesta.json();

        // Si el backend rechaza el examen
        if (!respuesta.ok) {
            throw new Error(resultado.detail || "No se pudo importar el examen");
        }

        // Mostrar confirmación
        mensajeImportacion.textContent =
            `Examen "${resultado.titulo}" importado correctamente.`;

        mensajeImportacion.style.color = "green";

        // Limpiar el cuadro de texto
        campoJSON.value = "";

        // Actualizar la biblioteca
        await cargarExamenes();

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


// Cargar la biblioteca al abrir la página
cargarExamenes();
