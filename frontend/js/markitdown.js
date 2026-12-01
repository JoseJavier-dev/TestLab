
const formulario = document.getElementById("formularioConversion");

const archivoPDF = document.getElementById("archivoPDF");
const btnConvertir = document.getElementById("btnConvertir");

const mensajeConversion = document.getElementById("mensajeConversion");
const resultadoConversion = document.getElementById("resultadoConversion");
const contenidoMarkdown = document.getElementById("contenidoMarkdown");

const btnCopiarMarkdown = document.getElementById("btnCopiarMarkdown");
const btnDescargarMarkdown = document.getElementById("btnDescargarMarkdown");


// Enviar el PDF al backend
formulario.addEventListener("submit", async evento => {

    evento.preventDefault();

    const archivo = archivoPDF.files[0];

    if (!archivo) {
        mensajeConversion.textContent = "Selecciona un PDF.";
        return;
    }

    const datos = new FormData();
    datos.append("archivo", archivo);

    btnConvertir.disabled = true;
    btnConvertir.textContent = "Convirtiendo...";
    mensajeConversion.textContent = "Procesando documento...";
    resultadoConversion.hidden = true;

    try {

        const respuesta = await fetch("/api/convertir-pdf", {
            method: "POST",
            body: datos
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(resultado.detail || "Error al convertir el PDF");
        }

        contenidoMarkdown.value = resultado.markdown;

        resultadoConversion.hidden = false;
        mensajeConversion.textContent = "Conversión completada correctamente.";

    } catch (error) {

        console.error(error);
        mensajeConversion.textContent = error.message;

    } finally {

        btnConvertir.disabled = false;
        btnConvertir.textContent = "Convertir a Markdown";

    }

});


// Copiar el Markdown
btnCopiarMarkdown.addEventListener("click", async () => {

    try {

        await navigator.clipboard.writeText(contenidoMarkdown.value);

        mensajeConversion.textContent = "Markdown copiado correctamente.";

    } catch (error) {

        console.error(error);
        mensajeConversion.textContent = "No se pudo copiar el contenido.";

    }

});


// Descargar el Markdown como archivo .md
btnDescargarMarkdown.addEventListener("click", () => {

    const contenido = contenidoMarkdown.value;

    const blob = new Blob([contenido], {
        type: "text/markdown;charset=utf-8"
    });

    const url = URL.createObjectURL(blob);

    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = "documento.md";

    enlace.click();

    URL.revokeObjectURL(url);

});
