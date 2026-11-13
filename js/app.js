const coloresFiesta = ['#f43f5e', '#5b9bd5', '#fef08a', '#a855f7', '#34d399'];

let hojaActual = 0;
const totalHojas = 4;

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

function actualizarLibro3D() {
    const libro = document.getElementById('libro-3d');
    const ctrlPortada = document.getElementById('controles-portada');
    const ctrlPaginas = document.getElementById('controles-paginas');
    const btnPrev = document.getElementById('btn-prev');
    const btnNext = document.getElementById('btn-next');

    libro.classList.remove('abierto', 'cerrado-final');
    if (hojaActual === 0) {
        ctrlPortada.classList.remove('hidden');
        ctrlPaginas.classList.add('hidden');
    } else if (hojaActual === totalHojas) {
        libro.classList.add('cerrado-final');
        ctrlPortada.classList.add('hidden');
        ctrlPaginas.classList.remove('hidden');
    } else {
        libro.classList.add('abierto');
        ctrlPortada.classList.add('hidden');
        ctrlPaginas.classList.remove('hidden');
    }

    for (let i = 1; i <= totalHojas; i++) {
        const hoja = document.getElementById(`hoja-${i}`);
        if (i <= hojaActual) {
            hoja.classList.add('volteada');
            hoja.style.zIndex = i;
        } else {
            hoja.classList.remove('volteada');
            hoja.style.zIndex = (totalHojas - i) + 1;
        }
    }

    btnPrev.disabled = hojaActual === 0;
    btnNext.disabled = hojaActual === totalHojas;
}

function abrirLibro() {
    hojaActual = 1;
    actualizarLibro3D();
}

function cerrarLibro() {
    hojaActual = 0;
    actualizarLibro3D();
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
            actualizarLibro3D();
        }, 1900);
    });

    actualizarLibro3D();

    document.getElementById('btn-abrir-libro').addEventListener('click', abrirLibro);
    document.getElementById('btn-cerrar-libro').addEventListener('click', cerrarLibro);

    document.getElementById('btn-next').addEventListener('click', () => {
        if (hojaActual < totalHojas) {
            hojaActual++;
            actualizarLibro3D();
        }
    });

    document.getElementById('btn-prev').addEventListener('click', () => {
        if (hojaActual > 0) {
            hojaActual--;
            actualizarLibro3D();
        }
    });

    for (let i = 1; i <= totalHojas; i++) {
        const hoja = document.getElementById(`hoja-${i}`);
        hoja.addEventListener('click', () => {
            if (hojaActual === i - 1) {
                hojaActual = i;
            } else if (hojaActual === i) {
                hojaActual = i - 1;
            }
            actualizarLibro3D();
        });
    }
});