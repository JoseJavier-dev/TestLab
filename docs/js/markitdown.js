
const formulario = document.getElementById("formularioConversion");

const archivoPDF = document.getElementById("archivoPDF");
const btnConvertir = document.getElementById("btnConvertir");

const mensajeConversion = document.getElementById("mensajeConversion");
const resultadoConversion = document.getElementById("resultadoConversion");
const contenidoMarkdown = document.getElementById("contenidoMarkdown");

const btnCopiarMarkdown = document.getElementById("btnCopiarMarkdown");
const btnDescargarMarkdown = document.getElementById("btnDescargarMarkdown");

// Configurar el trabajador de PDF.js
pdfjsLib.GlobalWorkerOptions.workerSrc =
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";


// Convertir las páginas del PDF a Markdown
formulario.addEventListener("submit", async evento => {

    evento.preventDefault();

    const archivo = archivoPDF.files[0];

    if (!archivo) {
        mensajeConversion.textContent = "Selecciona un PDF.";
        return;
    }

    if (archivo.type !== "application/pdf") {
        mensajeConversion.textContent = "El archivo seleccionado no es un PDF.";
        return;
    }

    btnConvertir.disabled = true;
    btnConvertir.textContent = "Convirtiendo...";
    mensajeConversion.textContent = "Procesando documento...";
    resultadoConversion.hidden = true;

    try {

        // Leer el archivo en memoria
        const datos = new Uint8Array(await archivo.arrayBuffer());

        // Abrir el PDF con PDF.js
        const documento = await pdfjsLib.getDocument({
            data: datos
        }).promise;

        let markdown = "";

        // Recorrer todas las páginas
        for (let numero = 1; numero <= documento.numPages; numero++) {

            const pagina = await documento.getPage(numero);
            const contenido = await pagina.getTextContent();

            // Obtener los elementos de texto con sus posiciones
            const elementos = contenido.items
                .filter(item => item.str && item.str.trim())
                .map(item => ({
                    texto: item.str.trim(),
                    x: item.transform[4],
                    y: item.transform[5]
                }));

            // Ordenar de arriba a abajo y de izquierda a derecha
            elementos.sort((a, b) => {
                if (Math.abs(b.y - a.y) > 2) {
                    return b.y - a.y;
                }

                return a.x - b.x;
            });

            // Agrupar los elementos que pertenecen a la misma línea
            const lineas = [];

            elementos.forEach(elemento => {

                let linea = lineas.find(
                    linea => Math.abs(linea.y - elemento.y) <= 2
                );

                if (!linea) {
                    linea = {
                        y: elemento.y,
                        elementos: []
                    };

                    lineas.push(linea);
                }

                linea.elementos.push(elemento);
            });

            // Construir el texto de la página
            const textoPagina = lineas
                .sort((a, b) => b.y - a.y)
                .map(linea => {
                    return linea.elementos
                        .sort((a, b) => a.x - b.x)
                        .map(elemento => elemento.texto)
                        .join(" ");
                })
                .filter(linea => linea.trim())
                .join("\n");

            markdown += `## Página ${numero}\n\n`;
            markdown += textoPagina + "\n\n";
        }

        contenidoMarkdown.value = markdown.trim();

        resultadoConversion.hidden = false;
        mensajeConversion.textContent =
            "Conversión completada correctamente.";

    } catch (error) {

        console.error("Error al convertir el PDF:", error);
        mensajeConversion.textContent =
            "No se pudo convertir el PDF. Comprueba que no esté dañado o protegido.";

    } finally {

        btnConvertir.disabled = false;
        btnConvertir.textContent = "Convertir a Markdown";

    }

});


// Copiar el Markdown
btnCopiarMarkdown.addEventListener("click", async () => {

    try {

        await navigator.clipboard.writeText(contenidoMarkdown.value);

        mensajeConversion.textContent =
            "Markdown copiado correctamente.";

    } catch (error) {

        console.error(error);
        mensajeConversion.textContent =
            "No se pudo copiar el contenido.";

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
