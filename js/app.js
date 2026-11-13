const coloresFiesta = ['#f43f5e', '#38bdf8', '#fef08a', '#a855f7', '#34d399'];

// ==========================================
// CONTENIDO DEL LIBRO (Organizado por parejas de páginas)
// ==========================================
const paginasLibro = [
    {
        izq: `<h2>Prólogo</h2><p>Hoy es un día muy especial y quería prepararte algo único, hecho con todo el cariño del mundo solo para ti.</p>`,
        der: `<h2>Índice</h2><p>Pasa las páginas para descubrir los recuerdos, dedicatorias y sorpresas que he guardado para esta fecha.</p>`
    },
    {
        izq: `<h2>Capítulo I</h2><p>Aquí puedes escribir vuestros mejores recuerdos juntos, aquellas anécdotas que siempre os hacen reír.</p>`,
        der: `<h2>Capítulo II</h2><p>Cada momento compartido se convierte en un tesoro. Gracias por estar siempre en las buenas y en las malas.</p>`
    },
    {
        izq: `<h2>Epílogo</h2><p>Que este nuevo año de vida te traiga toda la felicidad, salud y éxitos que te mereces.</p>`,
        der: `<h2>Feliz Cumpleaños</h2><p><strong>¡Disfruta de tu gran día al máximo! 🎂✨</strong></p>`
    }
];

let parejaActual = 0;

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

function renderizarParejaPaginas() {
    const contenidoIzq = document.getElementById('contenido-izq');
    const contenidoDer = document.getElementById('contenido-der');
    const numIzq = document.getElementById('num-izq');
    const numDer = document.getElementById('num-der');
    const btnPrev = document.getElementById('btn-prev');
    const btnNext = document.getElementById('btn-next');

    const actual = paginasLibro[parejaActual];
    contenidoIzq.innerHTML = actual.izq;
    contenidoDer.innerHTML = actual.der;

    numIzq.textContent = (parejaActual * 2) + 1;
    numDer.textContent = (parejaActual * 2) + 2;

    btnPrev.disabled = parejaActual === 0;
    btnNext.disabled = parejaActual === paginasLibro.length - 1;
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

        parejaActual = 0;
        renderizarParejaPaginas();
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
        if (parejaActual < paginasLibro.length - 1) {
            parejaActual++;
            renderizarParejaPaginas();
        }
    });

    document.getElementById('btn-prev').addEventListener('click', () => {
        if (parejaActual > 0) {
            parejaActual--;
            renderizarParejaPaginas();
        }
    });
});