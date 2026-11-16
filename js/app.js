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

function actualizarLibro3D(retrasarZIndexCierre = false) {
    const libro = document.getElementById('libro-3d');
    const ctrlPortada = document.getElementById('controles-portada');
    const ctrlPaginas = document.getElementById('controles-paginas');
    const btnPrev = document.getElementById('btn-prev');
    const btnNext = document.getElementById('btn-next');
    const btnCerrar = document.getElementById('btn-cerrar-libro');

    libro.classList.remove('abierto', 'cerrado-final');
    if (hojaActual === 0) {
        ctrlPortada.classList.remove('hidden');
        ctrlPaginas.classList.add('hidden');
        btnCerrar.textContent = 'Cerrar Libro';
    } else if (hojaActual === totalHojas) {
        libro.classList.add('cerrado-final');
        ctrlPortada.classList.add('hidden');
        ctrlPaginas.classList.remove('hidden');
        btnCerrar.textContent = 'Ver Portada';
    } else {
        libro.classList.add('abierto');
        ctrlPortada.classList.add('hidden');
        ctrlPaginas.classList.remove('hidden');
        btnCerrar.textContent = 'Cerrar Libro';
    }

    for (let i = 1; i <= totalHojas; i++) {
        const hoja = document.getElementById(`hoja-${i}`);
        if (i <= hojaActual) {
            hoja.classList.add('volteada');
            hoja.style.zIndex = i;
        } else {
            hoja.classList.remove('volteada');
            if (retrasarZIndexCierre) {
                setTimeout(() => {
                    if (hojaActual === 0) {
                        hoja.style.zIndex = (totalHojas - i) + 1;
                    }
                }, 425);
            } else {
                hoja.style.zIndex = (totalHojas - i) + 1;
            }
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
    const vieneDelFinal = hojaActual === totalHojas;
    hojaActual = 0;
    actualizarLibro3D(vieneDelFinal);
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
            if (hojaActual === totalHojas) {
                cerrarLibro();
                return;
            }
            if (hojaActual === i - 1) {
                hojaActual = i;
            } else if (hojaActual === i) {
                hojaActual = i - 1;
            }
            actualizarLibro3D();
        });
    }

    // Física orgánica de la llama al pasar el dedo/ratón
    const llama = document.getElementById('llama');
    let objetivoInclinacion = 0;
    let inclinacionActual = 0;

    llama.addEventListener('mousemove', (e) => {
        if (llama.classList.contains('apagada')) return;
        const rect = llama.getBoundingClientRect();
        // Posición normalizada de -1 (izquierda) a +1 (derecha)
        const relX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        
        // La llama se inclina suavemente hacia el lado opuesto al cursor
        objetivoInclinacion = -relX * 26;
    });

    llama.addEventListener('mouseleave', () => {
        objetivoInclinacion = 0;
    });

    // Bucle de interpolación suave (60 FPS)
    function animarFisicaLlama() {
        if (!llama.classList.contains('apagada')) {
            inclinacionActual += (objetivoInclinacion - inclinacionActual) * 0.14;
            const intensidad = Math.min(Math.abs(inclinacionActual) / 26, 1);

            llama.style.setProperty('--inclinacion', `${inclinacionActual.toFixed(2)}deg`);
            llama.style.setProperty('--sesgo', `${(inclinacionActual * 0.35).toFixed(2)}deg`);
            llama.style.setProperty('--estiramiento', `${(1 + intensidad * 0.14).toFixed(2)}`);
            
            requestAnimationFrame(animarFisicaLlama);
        }
    }
    animarFisicaLlama();
});