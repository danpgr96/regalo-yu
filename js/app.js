const coloresFiesta = ['#f43f5e', '#38bdf8', '#fef08a', '#a855f7', '#34d399'];

// ==========================================
// CONTENIDO DEL LIBRO (Edita aquí tus páginas)
// ==========================================
const paginasLibro = [
    `<h2>Prólogo: ¡Feliz Cumpleaños!</h2>
     <p>Hoy es un día especial y quería prepararte algo diferente, algo hecho desde cero solo para ti.</p>
     <p>Pasa la página para empezar a leer...</p>`,
     
    `<h2>Capítulo 1: Nuestros momentos</h2>
     <p>Aquí puedes escribir tus recuerdos favoritos, anécdotas que solo vosotros entendéis y todo lo que habéis vivido juntos.</p>
     <p>Puedes añadir tantos párrafos como necesites en cada página.</p>`,
     
    `<h2>Epílogo: Por muchos años más</h2>
     <p>Gracias por ser como eres y por estar siempre ahí. Que este nuevo año te traiga todo lo bueno que te mereces.</p>
     <p><strong>¡Feliz vuelta al sol! 🎂✨</strong></p>`
];

let paginaActual = 0;

function dispararDesdeElemento(elemento, angulo) {
    if (typeof confetti !== 'function') return;
    const rect = elemento.getBoundingClientRect();
    const x = (rect.left + rect.width / 2) / window.innerWidth;
    const y = (rect.top + rect.height / 2) / window.innerHeight;

    confetti({
        particleCount: 45,
        angle: angulo,
        spread: 70,
        startVelocity: 40,
        origin: { x: x, y: y },
        colors: coloresFiesta,
        zIndex: 999
    });
}

function disparoDoble() {
    const izq = document.getElementById('lanzador-izq');
    const der = document.getElementById('lanzador-der');
    if (izq && der) {
        dispararDesdeElemento(izq, 60);
        dispararDesdeElemento(der, 120);
    }
}

function renderizarPagina(direccion = null) {
    const hoja = document.getElementById('hoja-libro');
    const contenedorTexto = document.getElementById('contenido-libro');
    const indicador = document.getElementById('indicador-pagina');
    const btnPrev = document.getElementById('btn-prev');
    const btnNext = document.getElementById('btn-next');

    const actualizarContenido = () => {
        contenedorTexto.innerHTML = paginasLibro[paginaActual];
        indicador.textContent = `— Página ${paginaActual + 1} de ${paginasLibro.length} —`;
        btnPrev.disabled = paginaActual === 0;
        btnNext.disabled = paginaActual === paginasLibro.length - 1;
    };

    if (direccion) {
        const claseAnim = direccion === 'next' ? 'pasando-next' : 'pasando-prev';
        hoja.classList.add(claseAnim);
        setTimeout(() => {
            actualizarContenido();
            hoja.classList.remove(claseAnim);
        }, 250);
    } else {
        actualizarContenido();
    }
}

function abrirLibro() {
    const portada = document.getElementById('portada-libro');
    const interior = document.getElementById('interior-libro');
    const ctrlPortada = document.getElementById('controles-portada');
    const ctrlPaginas = document.getElementById('controles-paginas');

    ctrlPortada.classList.add('hidden');
    portada.classList.add('abriendose');

    setTimeout(() => {
        portada.classList.add('hidden');
        portada.classList.remove('abriendose');

        interior.classList.remove('hidden');
        interior.classList.add('desplegando');
        ctrlPaginas.classList.remove('hidden');

        paginaActual = 0;
        renderizarPagina();
    }, 700);
}

function cerrarLibro() {
    const portada = document.getElementById('portada-libro');
    const interior = document.getElementById('interior-libro');
    const ctrlPortada = document.getElementById('controles-portada');
    const ctrlPaginas = document.getElementById('controles-paginas');

    interior.classList.add('hidden');
    interior.classList.remove('desplegando');
    ctrlPaginas.classList.add('hidden');

    portada.classList.remove('hidden');
    portada.classList.add('fade-in');
    ctrlPortada.classList.remove('hidden');
}

document.addEventListener('DOMContentLoaded', () => {
    const izq = document.getElementById('lanzador-izq');
    const der = document.getElementById('lanzador-der');
    const btnSoplar = document.getElementById('btn-soplar');

    izq.addEventListener('click', () => dispararDesdeElemento(izq, 60));
    der.addEventListener('click', () => dispararDesdeElemento(der, 120));

    setTimeout(disparoDoble, 300);

    const intervaloConfeti = setInterval(() => {
        if (!document.getElementById('seccion-tarta').classList.contains('hidden')) {
            disparoDoble();
        }
    }, 4000);

    btnSoplar.addEventListener('click', () => {
        btnSoplar.disabled = true;
        clearInterval(intervaloConfeti);

        document.getElementById('llama').classList.add('apagada');
        document.getElementById('humo').classList.add('subiendo');

        setTimeout(() => {
            if (typeof confetti === 'function') {
                confetti({ particleCount: 130, spread: 100, origin: { y: 0.55 }, zIndex: 999 });
            }
        }, 500);

        setTimeout(() => {
            document.getElementById('seccion-tarta').classList.add('fade-out');
        }, 1200);

        setTimeout(() => {
            document.getElementById('seccion-tarta').classList.add('hidden');
            const seccionLibro = document.getElementById('seccion-libro');
            seccionLibro.classList.remove('hidden');
            seccionLibro.classList.add('fade-in');
        }, 1900);
    });

    document.getElementById('portada-libro').addEventListener('click', abrirLibro);
    document.getElementById('btn-abrir-libro').addEventListener('click', abrirLibro);
    document.getElementById('btn-cerrar-libro').addEventListener('click', cerrarLibro);

    document.getElementById('btn-next').addEventListener('click', () => {
        if (paginaActual < paginasLibro.length - 1) {
            paginaActual++;
            renderizarPagina('next');
        }
    });

    document.getElementById('btn-prev').addEventListener('click', () => {
        if (paginaActual > 0) {
            paginaActual--;
            renderizarPagina('prev');
        }
    });
});