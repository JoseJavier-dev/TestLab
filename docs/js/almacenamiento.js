
const CLAVE_EXAMENES = "testlab_examenes";

// Obtener todos los exámenes guardados
function obtenerExamenes() {
    return JSON.parse(localStorage.getItem(CLAVE_EXAMENES)) || [];
}

// Guardar todos los exámenes
function guardarExamenes(examenes) {
    localStorage.setItem(CLAVE_EXAMENES, JSON.stringify(examenes));
}

// Buscar un examen por su identificador
function obtenerExamen(id) {
    return obtenerExamenes().find(examen => examen.id === id);
}

// Añadir un examen
function agregarExamen(examen) {
    const examenes = obtenerExamenes();
    examenes.push(examen);
    guardarExamenes(examenes);
}

// Eliminar un examen
function eliminarExamen(id) {
    const examenes = obtenerExamenes()
        .filter(examen => examen.id !== id);

    guardarExamenes(examenes);
}

// Actualizar título y asignatura
function actualizarExamen(id, titulo, asignatura) {
    const examenes = obtenerExamenes();

    const examen = examenes.find(examen => examen.id === id);

    if (!examen) return false;

    examen.titulo = titulo;
    examen.asignatura = asignatura;

    guardarExamenes(examenes);
    return true;
}
