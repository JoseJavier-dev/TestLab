from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from pathlib import Path

import json
import re
from fastapi import Body, HTTPException
import time



from fastapi import UploadFile, File
import pymupdf
app = FastAPI(title="TestLab")

import sys
from pathlib import Path

# Detectar si TestLab se ejecuta como .exe o desde Python
if getattr(sys, "frozen", False):
    # Carpeta donde está TestLab.exe
    BASE_DIR = Path(sys.executable).resolve().parent

    # Carpeta donde PyInstaller ha incluido el frontend
    FRONTEND_DIR = Path(sys._MEIPASS) / "frontend"

else:
    # Ejecución normal durante el desarrollo
    BASE_DIR = Path(__file__).resolve().parent.parent
    FRONTEND_DIR = BASE_DIR / "frontend"

# Carpetas externas y modificables
EXAMENES_DIR = BASE_DIR / "examenes"
DOCUMENTOS_DIR = BASE_DIR / "documentos"

EXAMENES_DIR.mkdir(exist_ok=True)
DOCUMENTOS_DIR.mkdir(exist_ok=True)
 
def obtener_titulos():
    """Devuelve los títulos de todos los exámenes guardados."""
    titulos = []

    for archivo in EXAMENES_DIR.glob("*.json"):
        try:
            with open(archivo, "r", encoding="utf-8") as f:
                examen = json.load(f)

            if isinstance(examen, dict):
                titulo = examen.get("titulo")
                if isinstance(titulo, str):
                    titulos.append(titulo.casefold())

        except (json.JSONDecodeError, OSError):
            continue

    return titulos


def evitar_titulo_duplicado(titulo):
    """Busca un título disponible y añade o actualiza su número."""
    titulos_existentes = obtener_titulos()

    # Comprobar si el título termina en (número)
    coincidencia = re.match(r"^(.*?)\s*\((\d+)\)$", titulo)

    if coincidencia:
        base = coincidencia.group(1).strip()
        numero = max(2, int(coincidencia.group(2)))
    else:
        base = titulo.strip()
        numero = 2

    # Si el título original está libre, conservarlo
    if titulo.casefold() not in titulos_existentes:
        return titulo

    # Buscar el siguiente número disponible
    while True:
        nuevo_titulo = f"{base} ({numero})"

        if nuevo_titulo.casefold() not in titulos_existentes:
            return nuevo_titulo

        numero += 1


def obtener_nombre_archivo():
    """Genera el siguiente nombre de archivo disponible."""
    numero = 1

    while True:
        nombre = f"examen_{numero:03d}.json"
        ruta = EXAMENES_DIR / nombre

        if not ruta.exists():
            return ruta

        numero += 1

@app.post("/api/ping")
def recibir_ping():
    app.state.ultima_actividad = time.monotonic()
    return {"ok": True}
# API: obtener lista de exámenes
 

@app.get("/api/examenes")
def obtener_examenes():
    lista = []

    for archivo in EXAMENES_DIR.glob("*.json"):
        try:
            with open(archivo, "r", encoding="utf-8") as f:
                examen = json.load(f)

            if not isinstance(examen, dict):
                continue

            lista.append({
                "titulo": examen.get("titulo", archivo.stem),
                "asignatura": examen.get("asignatura", ""),
                "preguntas": len(examen.get("preguntas", [])),
                "archivo": archivo.name
            })

        except (json.JSONDecodeError, OSError) as error:
            print(f"Error leyendo {archivo}: {error}")

    return lista


@app.post("/api/examenes")
def importar_examen(examen: dict = Body(...)):

    # Comprobar los datos principales
    if not isinstance(examen.get("titulo"), str) or not examen["titulo"].strip():
        raise HTTPException(400, "El título es obligatorio")

    if not isinstance(examen.get("asignatura"), str) or not examen["asignatura"].strip():
        raise HTTPException(400, "La asignatura es obligatoria")

    preguntas = examen.get("preguntas")

    if not isinstance(preguntas, list) or not preguntas:
        raise HTTPException(400, "El examen debe contener preguntas")

    # Comprobar el contenido de cada pregunta
    ids = set()

    for pregunta in preguntas:
        if not isinstance(pregunta, dict):
            raise HTTPException(400, "Formato de pregunta incorrecto")

        identificador = pregunta.get("id")
        enunciado = pregunta.get("enunciado")
        opciones = pregunta.get("opciones")
        respuesta = pregunta.get("respuestaCorrecta")
        explicacion = pregunta.get("explicacion", "")

        if type(identificador) is not int or identificador <= 0:
            raise HTTPException(400, "El ID debe ser un entero positivo")

        if identificador in ids:
            raise HTTPException(400, "Hay IDs de preguntas duplicados")

        ids.add(identificador)

        if not isinstance(enunciado, str) or not enunciado.strip():
            raise HTTPException(400, "El enunciado es obligatorio")

        if not isinstance(opciones, list) or len(opciones) < 2:
            raise HTTPException(400, "Cada pregunta necesita al menos dos opciones")

        if not all(isinstance(opcion, str) and opcion.strip() for opcion in opciones):
            raise HTTPException(400, "Las opciones deben ser textos no vacíos")

        if type(respuesta) is not int or not 0 <= respuesta < len(opciones):
            raise HTTPException(400, "La respuesta correcta no es válida")

        if not isinstance(explicacion, str):
            raise HTTPException(400, "La explicación debe ser un texto")

        pregunta["explicacion"] = explicacion

    # Evitar títulos duplicados
    examen["titulo"] = evitar_titulo_duplicado(examen["titulo"].strip())

    # Guardar con un nombre automático
    ruta = obtener_nombre_archivo()

    try:
        with open(ruta, "w", encoding="utf-8") as f:
            json.dump(examen, f, ensure_ascii=False, indent=4)

    except OSError:
        raise HTTPException(500, "No se pudo guardar el examen")

    return {
        "mensaje": "Examen importado correctamente",
        "titulo": examen["titulo"],
        "archivo": ruta.name
    }

@app.get("/api/examenes/{archivo}")
def obtener_examen(archivo: str):

    # Evitar que se acceda a archivos fuera de examenes/
    if Path(archivo).name != archivo or not archivo.endswith(".json"):
        raise HTTPException(400, "Nombre de archivo no válido")

    ruta = EXAMENES_DIR / archivo

    if not ruta.is_file():
        raise HTTPException(404, "Examen no encontrado")

    try:
        with open(ruta, "r", encoding="utf-8") as f:
            examen = json.load(f)

        return examen

    except json.JSONDecodeError:
        raise HTTPException(500, "El archivo JSON está dañado")


@app.delete("/api/examenes/{archivo}")
def eliminar_examen(archivo: str):

    # Evitar acceder a archivos fuera de la carpeta examenes
    if Path(archivo).name != archivo or not archivo.endswith(".json"):
        raise HTTPException(400, "Nombre de archivo no válido")

    ruta = EXAMENES_DIR / archivo

    if not ruta.is_file():
        raise HTTPException(404, "Examen no encontrado")

    try:
        ruta.unlink()

    except OSError:
        raise HTTPException(500, "No se pudo eliminar el examen")

    return {
        "mensaje": "Examen eliminado correctamente",
        "archivo": archivo
    }

@app.put("/api/examenes/{archivo}")
def editar_examen(archivo: str, datos: dict = Body(...)):

    if Path(archivo).name != archivo or not archivo.endswith(".json"):
        raise HTTPException(400, "Nombre de archivo no válido")

    ruta = EXAMENES_DIR / archivo

    if not ruta.is_file():
        raise HTTPException(404, "Examen no encontrado")

    titulo = datos.get("titulo")
    asignatura = datos.get("asignatura")

    if not isinstance(titulo, str) or not titulo.strip():
        raise HTTPException(400, "El título es obligatorio")

    if not isinstance(asignatura, str) or not asignatura.strip():
        raise HTTPException(400, "La asignatura es obligatoria")

    # Comprobar que no exista otro examen con el mismo título
    for otro_archivo in EXAMENES_DIR.glob("*.json"):

        if otro_archivo.name == archivo:
            continue

        try:
            with open(otro_archivo, "r", encoding="utf-8") as f:
                otro_examen = json.load(f)

            otro_titulo = otro_examen.get("titulo", "")

            if otro_titulo.casefold() == titulo.strip().casefold():
                raise HTTPException(409, "Ya existe un examen con ese título")

        except json.JSONDecodeError:
            continue

    try:
        with open(ruta, "r", encoding="utf-8") as f:
            examen = json.load(f)

        examen["titulo"] = titulo.strip()
        examen["asignatura"] = asignatura.strip()

        with open(ruta, "w", encoding="utf-8") as f:
            json.dump(examen, f, ensure_ascii=False, indent=4)

    except json.JSONDecodeError:
        raise HTTPException(500, "El archivo JSON está dañado")
    except OSError:
        raise HTTPException(500, "No se pudo guardar el examen")

    return {
        "mensaje": "Examen actualizado correctamente",
        "titulo": examen["titulo"],
        "asignatura": examen["asignatura"]
    }

@app.post("/api/convertir-pdf")
async def convertir_pdf(archivo: UploadFile = File(...)):

    # Comprobar que se ha seleccionado un PDF
    if not archivo.filename or not archivo.filename.lower().endswith(".pdf"):
        raise HTTPException(400, "Debes seleccionar un archivo PDF")

    # Leer el archivo recibido
    contenido = await archivo.read()

    if not contenido:
        raise HTTPException(400, "El archivo está vacío")

    try:
        # Abrir el PDF desde memoria
        documento = pymupdf.open(stream=contenido, filetype="pdf")

        # Crear el contenido Markdown
        markdown = f"# {Path(archivo.filename).stem}\n\n"

        # Recorrer todas las páginas
        for numero, pagina in enumerate(documento, start=1):

            texto = pagina.get_text("text").strip()

            markdown += f"## Página {numero}\n\n"

            if texto:
                markdown += texto + "\n\n"
            else:
                markdown += "*Esta página no contiene texto extraíble.*\n\n"

        documento.close()

        return {
            "markdown": markdown
        }

    except Exception as error:
        print(f"Error convirtiendo PDF: {error}")
        raise HTTPException(500, "No se pudo convertir el PDF")

# Servir frontend
app.mount(
    "/",
    StaticFiles(directory=FRONTEND_DIR, html=True),
    name="frontend"
)
