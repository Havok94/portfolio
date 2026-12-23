// =========================================================
// MENÚ HAMBURGUESA
// =========================================================

// Buscamos el botón del menú hamburguesa.
const botonMenu = document.querySelector(".menu-toggle");

// Buscamos el elemento <nav> que contiene los enlaces.
const menu = document.querySelector("nav");

// Detectamos cuando el usuario hace clic en el botón.
botonMenu.addEventListener("click", function () {

    // Agregamos o quitamos la clase "activo" del menú.
    menu.classList.toggle("activo");

    // Comprobamos si el menú quedó abierto.
    const abierto = menu.classList.contains("activo");

    // Actualizamos el atributo de accesibilidad.
    botonMenu.setAttribute("aria-expanded", abierto);
});


// =========================================================
// MODO OSCURO Y LOCALSTORAGE
// =========================================================

// Buscamos el botón que permite cambiar el tema.
const botonTema = document.querySelector(".tema-toggle");

// Buscamos el icono que está dentro del botón.
const iconoTema = botonTema.querySelector("i");

// Esta función aplica el tema recibido y actualiza el botón.
function aplicarTema(modoOscuro) {

    // Activamos o quitamos la clase que cambia los colores del sitio.
    document.body.classList.toggle("modo-oscuro", modoOscuro);

    // Actualizamos el icono según el tema activo.
    if (modoOscuro) {
        iconoTema.classList.remove("fa-moon");
        iconoTema.classList.add("fa-sun");
    } else {
        iconoTema.classList.remove("fa-sun");
        iconoTema.classList.add("fa-moon");
    }

    // Actualizamos los atributos de accesibilidad del botón.
    botonTema.setAttribute(
        "aria-label",
        modoOscuro ? "Activar modo claro" : "Activar modo oscuro"
    );
    botonTema.setAttribute("aria-pressed", modoOscuro);
}

// ---------------------------------------------------------
// Recuperar la preferencia guardada
// ---------------------------------------------------------

// Consultamos en LocalStorage si existe un tema guardado.
const temaGuardado = localStorage.getItem("tema");

// Si el valor guardado es "oscuro", activamos ese tema.
// Si no existe o es otro valor, comenzamos en modo claro.
aplicarTema(temaGuardado === "oscuro");

// ---------------------------------------------------------
// Guardar la preferencia cuando el usuario cambia el tema
// ---------------------------------------------------------

// Detectamos cuando el usuario hace clic en el botón de tema.
botonTema.addEventListener("click", function () {

    // Averiguamos si el modo oscuro está activo actualmente.
    const modoOscuroActivo = document.body.classList.contains("modo-oscuro");

    // Invertimos el estado actual para obtener el nuevo tema.
    const nuevoTema = !modoOscuroActivo;

    // Aplicamos el nuevo tema y actualizamos el botón.
    aplicarTema(nuevoTema);

    // Guardamos la preferencia en LocalStorage.
    // Se almacena texto: "oscuro" o "claro".
    localStorage.setItem("tema", nuevoTema ? "oscuro" : "claro");
});

// Verificamos si el navegador admite Service Workers
if ("serviceWorker" in navigator) {

    // Esperamos a que la página termine de cargar
    window.addEventListener("load", () => {

        // Registramos el Service Worker
        navigator.serviceWorker.register("./sw.js")

            // Si se registra correctamente
            .then((registro) => {
                console.log("Service Worker registrado correctamente");
                console.log(registro);
            })

            // Si ocurre algún error
            .catch((error) => {
                console.error("Error al registrar el Service Worker:", error);
            });
    });
}

/* =========================================================
   VISOR SUPERPUESTO PARA CAPTURAS DE PROYECTOS
   Permite ampliar imágenes sin navegar fuera de la página.
========================================================= */

const visorImagen = document.querySelector("#visorImagen");
const imagenAmpliada = document.querySelector("#visorImagenAmpliada");
const visorDescripcion = document.querySelector("#visorDescripcion");
const botonCerrarVisor = document.querySelector("#visorCerrar");

// Selecciona tanto la captura principal como las imágenes de galería.
const imagenesProyectos = document.querySelectorAll(
    ".proyecto-demo img, .proyecto-galeria img"
);

let elementoAnteriorAlVisor = null;

function abrirVisor(imagen) {
    elementoAnteriorAlVisor = imagen;

    // Usa la fuente de imagen que el navegador ya está mostrando.
    imagenAmpliada.src = imagen.currentSrc || imagen.src;
    imagenAmpliada.alt = imagen.alt || "Captura ampliada del proyecto";
    visorDescripcion.textContent = imagen.alt || "";

    visorImagen.classList.add("visor-activo");
    visorImagen.setAttribute("aria-hidden", "false");
    document.body.classList.add("visor-abierto");
    botonCerrarVisor.focus();
}

function cerrarVisor() {
    if (!visorImagen.classList.contains("visor-activo")) return;

    visorImagen.classList.remove("visor-activo");
    visorImagen.setAttribute("aria-hidden", "true");
    document.body.classList.remove("visor-abierto");

    // Limpia la imagen al cerrar.
    imagenAmpliada.src = "";
    imagenAmpliada.alt = "";
    visorDescripcion.textContent = "";

    // Devuelve el foco a la captura que abrió el visor.
    if (elementoAnteriorAlVisor) {
        elementoAnteriorAlVisor.focus();
    }
}

imagenesProyectos.forEach((imagen) => {
    imagen.setAttribute("tabindex", "0");
    imagen.setAttribute("role", "button");
    imagen.setAttribute(
        "aria-label",
        `Ampliar imagen: ${imagen.alt || "captura del proyecto"}`
    );

    imagen.addEventListener("click", () => abrirVisor(imagen));

    // También permite abrir la captura usando Enter o la barra espaciadora.
    imagen.addEventListener("keydown", (evento) => {
        if (evento.key === "Enter" || evento.key === " ") {
            evento.preventDefault();
            abrirVisor(imagen);
        }
    });
});

botonCerrarVisor.addEventListener("click", cerrarVisor);

// Cierra al hacer clic en el fondo oscuro, fuera de la imagen.
visorImagen.addEventListener("click", (evento) => {
    if (evento.target === visorImagen) cerrarVisor();
});

// Cierra con Escape.
document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape") cerrarVisor();
});
