const coloresFiesta = ['#f43f5e', '#5b9bd5', '#fef08a', '#a855f7', '#34d399'];

const libroContenido = {
    portada: {
        subtitulo: 'Edición Especial',
        titulo: 'Lo extraordinario de tenerte',
        dedicatoria: 'Todas las formas en las que haces más bonito el mundo'
    },
    contraportada: {
        titulo: '¿Fin?',
        texto: 'No, simplemente es la continuación de una historia que todavía nos queda toda una vida por escribir'
    },
    paginas: [
        {
            titulo: 'Prólogo',
            parrafos: [
                'Aquí va el primer párrafo de tu mensaje. La primera letra tendrá automáticamente el estilo de letra capital.',
                'Aquí puedes añadir un segundo párrafo para esta primera página.'
            ]
        },
        {
            titulo: 'Capítulo I',
            parrafos: [
                'Este texto aparecerá en la página derecha al abrir el libro.',
                'Puedes escribir tantos párrafos como quepan en el alto de la hoja.'
            ]
        },
        {
            titulo: 'Capítulo II',
            parrafos: [
                'Al pasar de hoja, este texto aparecerá en la cara izquierda.',
                'Sigue añadiendo bloques aquí sin tener que tocar el HTML.'
            ]
        },
        {
            titulo: 'Capítulo III',
            parrafos: [
                'Este texto aparecerá en la cara derecha.',
                'Si añades más páginas al array, el libro calculará el total de hojas automáticamente.'
            ]
        }
    ]
};

let hojaActual = 0;
let totalHojas = 0;
let animandoHoja = false;
let timerAnimacionHoja = null;

const DURACION_GIRO_MS = 850;

function escaparHTML(texto) {
    if (texto === null || texto === undefined) return '';
    return String(texto)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function cambiarHojaConBloqueo(nuevaHoja) {
    if (animandoHoja) return;
    if (nuevaHoja < 0 || nuevaHoja > totalHojas || nuevaHoja === hojaActual) return;

    animandoHoja = true;
    hojaActual = nuevaHoja;
    actualizarLibro3D();

    clearTimeout(timerAnimacionHoja);
    timerAnimacionHoja = setTimeout(() => {
        animandoHoja = false;
    }, DURACION_GIRO_MS);
}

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

function construirLibroHTML() {
    const libro = document.getElementById('libro-3d');
    libro.innerHTML = '';

    const paginasInteriores = [...libroContenido.paginas];

    const renderizarCaraInterior = (pagina, numeroPagina, lado) => {
        if (!pagina || pagina.vacia) {
            return `<div class="cara ${lado === 'izq' ? 'atras pagina-izq' : 'frente pagina-der'}"></div>`;
        }
        const parrafosHTML = (pagina.parrafos || [])
            .map(p => `<p>${escaparHTML(p)}</p>`)
            .join('');
        return `
            <div class="cara ${lado === 'izq' ? 'atras pagina-izq' : 'frente pagina-der'}">
                <div class="contenido-pagina">
                    ${pagina.titulo ? `<h2>${escaparHTML(pagina.titulo)}</h2>` : ''}
                    ${parrafosHTML}
                </div>
                <span class="numero-pagina">${escaparHTML(numeroPagina)}</span>
            </div>
        `;
    };

    const hojasArray = [];

    hojasArray.push({
        tipo: 'portada',
        frente: 'portada',
        atras: paginasInteriores[0] || { vacia: true },
        numAtras: 1
    });

    let idx = 1;
    while (idx < paginasInteriores.length - 1) {
        hojasArray.push({
            tipo: 'intermedia',
            frente: paginasInteriores[idx],
            numFrente: idx + 1,
            atras: paginasInteriores[idx + 1],
            numAtras: idx + 2
        });
        idx += 2;
    }

    if (idx < paginasInteriores.length) {
        hojasArray.push({
            tipo: 'contraportada-con-pagina',
            frente: paginasInteriores[idx],
            numFrente: idx + 1,
            atras: 'contraportada'
        });
    } else {
        hojasArray.push({
            tipo: 'contraportada-directa',
            frente: { vacia: true },
            atras: 'contraportada'
        });
    }

    totalHojas = hojasArray.length;
    libro.style.setProperty('--total-hojas', totalHojas);

    const svgEsquinas = `
        <svg class="ornamento-esquina tl" viewBox="0 0 50 50" aria-hidden="true"><path d="M5,45 L5,15 Q5,5 15,5 L45,5" fill="none" stroke="#facc15" stroke-width="2"/><circle cx="15" cy="15" r="3" fill="#facc15"/></svg>
        <svg class="ornamento-esquina tr" viewBox="0 0 50 50" aria-hidden="true"><path d="M5,45 L5,15 Q5,5 15,5 L45,5" fill="none" stroke="#facc15" stroke-width="2"/><circle cx="15" cy="15" r="3" fill="#facc15"/></svg>
        <svg class="ornamento-esquina bl" viewBox="0 0 50 50" aria-hidden="true"><path d="M5,45 L5,15 Q5,5 15,5 L45,5" fill="none" stroke="#facc15" stroke-width="2"/><circle cx="15" cy="15" r="3" fill="#facc15"/></svg>
        <svg class="ornamento-esquina br" viewBox="0 0 50 50" aria-hidden="true"><path d="M5,45 L5,15 Q5,5 15,5 L45,5" fill="none" stroke="#facc15" stroke-width="2"/><circle cx="15" cy="15" r="3" fill="#facc15"/></svg>
    `;

    hojasArray.forEach((datosHoja, index) => {
        const i = index + 1;
        const hoja = document.createElement('div');
        hoja.className = 'hoja';
        hoja.id = `hoja-${i}`;
        hoja.style.setProperty('--i', i);

        let frenteHTML = '';
        let atrasHTML = '';

        if (datosHoja.tipo === 'portada') {
            frenteHTML = `
                <div class="cara frente portada-frente">
                    <div class="lomo-relieve">
                        <div class="nervio-lomo"></div>
                        <div class="nervio-lomo"></div>
                        <div class="nervio-lomo"></div>
                        <div class="nervio-lomo"></div>
                    </div>
                    <div class="marco-dorado-exterior">
                        <div class="marco-dorado-interior">
                            ${svgEsquinas}
                            <div class="contenido-portada">
                                <span class="subtitulo-oro">${escaparHTML(libroContenido.portada.subtitulo)}</span>
                                <h2 class="titulo-portada">${escaparHTML(libroContenido.portada.titulo)}</h2>
                                <div class="separador-oro">✦ ❖ ✦</div>
                                <p class="dedicatoria-portada">${escaparHTML(libroContenido.portada.dedicatoria)}</p>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        } else {
            frenteHTML = renderizarCaraInterior(datosHoja.frente, datosHoja.numFrente, 'der');
        }

        if (datosHoja.atras === 'contraportada') {
            atrasHTML = `
                <div class="cara atras contraportada-atras">
                    <div class="marco-dorado-exterior">
                        <div class="marco-dorado-interior">
                            ${svgEsquinas}
                            <div class="contenido-portada">
                                <h2 class="titulo-portada">${escaparHTML(libroContenido.contraportada.titulo)}</h2>
                                <div class="separador-oro">✦ ❖ ✦</div>
                                <p class="dedicatoria-portada">${escaparHTML(libroContenido.contraportada.texto)}</p>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        } else {
            atrasHTML = renderizarCaraInterior(datosHoja.atras, datosHoja.numAtras, 'izq');
        }

        hoja.innerHTML = frenteHTML + atrasHTML;

        hoja.addEventListener('click', (e) => {
            if (e.target.tagName === 'A' || e.target.tagName === 'BUTTON') return;

            if (hojaActual === totalHojas) {
                cerrarLibro();
                return;
            }
            if (hojaActual === i - 1) {
                cambiarHojaConBloqueo(i);
            } else if (hojaActual === i) {
                cambiarHojaConBloqueo(i - 1);
            }
        });

        libro.appendChild(hoja);
    });
}

function actualizarLibro3D() {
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
            hoja.style.zIndex = (totalHojas - i) + 1;
        }
    }

    btnPrev.disabled = hojaActual === 0;
    btnNext.disabled = hojaActual === totalHojas;
    actualizarIndicadorProgreso();
}

function actualizarIndicadorProgreso() {
    const contenedor = document.getElementById('progreso-lectura');
    const textoEl = document.getElementById('progreso-texto');
    const porcentajeEl = document.getElementById('progreso-porcentaje');
    const trackEl = document.getElementById('barra-progreso-track');
    const fillEl = document.getElementById('barra-progreso-fill');

    if (!contenedor || !textoEl || !porcentajeEl || !fillEl) return;

    const totalPaginas = libroContenido.paginas.length;

    if (hojaActual === 0 || totalHojas === 0) {
        contenedor.classList.add('hidden');
        fillEl.style.width = '0%';
        porcentajeEl.textContent = '0%';
        if (trackEl) trackEl.setAttribute('aria-valuenow', '0');
        return;
    }

    contenedor.classList.remove('hidden');

    const porcentaje = Math.round((hojaActual / totalHojas) * 100);
    fillEl.style.width = `${porcentaje}%`;
    porcentajeEl.textContent = `${porcentaje}%`;
    if (trackEl) trackEl.setAttribute('aria-valuenow', String(porcentaje));

    if (hojaActual === totalHojas) {
        textoEl.textContent = `Contraportada · Hoja ${hojaActual} de ${totalHojas}`;
        return;
    }

    const pagIzq = hojaActual === 1 ? 1 : (hojaActual - 1) * 2;
    const pagDer = hojaActual === 1 ? null : Math.min(pagIzq + 1, totalPaginas);

    if (pagDer !== null && pagIzq <= totalPaginas) {
        textoEl.textContent = `Hoja ${hojaActual} de ${totalHojas} · Págs. ${pagIzq}–${pagDer} de ${totalPaginas}`;
    } else if (pagIzq <= totalPaginas) {
        textoEl.textContent = `Hoja ${hojaActual} de ${totalHojas} · Pág. ${pagIzq} de ${totalPaginas}`;
    } else {
        textoEl.textContent = `Hoja ${hojaActual} de ${totalHojas}`;
    }
}

function abrirLibro() {
    cambiarHojaConBloqueo(1);
}

function cerrarLibro() {
    clearTimeout(timerAnimacionHoja);
    animandoHoja = false;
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

        const dedicatoriaTarta = document.getElementById('dedicatoria-tarta');
        if (dedicatoriaTarta) {
            dedicatoriaTarta.textContent = 'Que tu deseo vuele alto... este rincón es para ti ✨';
            dedicatoriaTarta.classList.add('pide-deseo');
        }

        document.getElementById('llama').classList.add('apagada');
        document.getElementById('humo').classList.add('subiendo');

        setTimeout(() => {
            if (typeof confetti === 'function') {
                confetti({ particleCount: 130, spread: 100, origin: { y: 0.55 }, zIndex: 999 });
            }
        }, 500);

        setTimeout(() => {
            document.getElementById('seccion-tarta').classList.add('fade-out');
            cambiarMusicaALibro();
        }, 2600);

        setTimeout(() => {
            document.getElementById('seccion-tarta').classList.add('hidden');
            const seccionLibro = document.getElementById('seccion-libro');
            seccionLibro.classList.remove('hidden');
            seccionLibro.classList.add('fade-in');
            hojaActual = 0;
            requestAnimationFrame(() => {
                actualizarLibro3D();
            });
        }, 3600);
    });

    construirLibroHTML();
    actualizarLibro3D();

    document.getElementById('btn-abrir-libro').addEventListener('click', abrirLibro);
    document.getElementById('btn-cerrar-libro').addEventListener('click', cerrarLibro);

    document.getElementById('btn-next').addEventListener('click', () => {
        if (hojaActual < totalHojas) {
            cambiarHojaConBloqueo(hojaActual + 1);
        }
    });

    document.getElementById('btn-prev').addEventListener('click', () => {
        if (hojaActual > 0) {
            cambiarHojaConBloqueo(hojaActual - 1);
        }
    });

    document.addEventListener('keydown', (e) => {
        const seccionLibro = document.getElementById('seccion-libro');
        if (!seccionLibro || seccionLibro.classList.contains('hidden')) return;
        if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;

        if (e.key === 'ArrowRight') {
            if (hojaActual < totalHojas) {
                e.preventDefault();
                cambiarHojaConBloqueo(hojaActual + 1);
            }
        } else if (e.key === 'ArrowLeft') {
            if (hojaActual > 0) {
                e.preventDefault();
                cambiarHojaConBloqueo(hojaActual - 1);
            }
        } else if (e.key === 'Escape') {
            if (hojaActual > 0) {
                e.preventDefault();
                cerrarLibro();
            }
        }
    });

    const escenaLibro = document.querySelector('.escena-libro');
    if (escenaLibro) {
        let touchStartX = 0;
        let touchStartY = 0;
        let bloqueadoPorClickHoja = false;

        escenaLibro.addEventListener('touchstart', (e) => {
            if (!e.touches || e.touches.length !== 1) return;
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
        }, { passive: true });

        escenaLibro.addEventListener('touchend', (e) => {
            if (!e.changedTouches || e.changedTouches.length !== 1) return;
            const deltaX = e.changedTouches[0].clientX - touchStartX;
            const deltaY = e.changedTouches[0].clientY - touchStartY;
            const umbralSwipe = 45;

            if (Math.abs(deltaX) > umbralSwipe && Math.abs(deltaX) > Math.abs(deltaY) * 1.2) {
                bloqueadoPorClickHoja = true;
                setTimeout(() => { bloqueadoPorClickHoja = false; }, 120);

                if (deltaX < 0) {
                    if (hojaActual === totalHojas) {
                        cerrarLibro();
                    } else if (hojaActual < totalHojas) {
                        cambiarHojaConBloqueo(hojaActual + 1);
                    }
                } else {
                    if (hojaActual > 0) {
                        cambiarHojaConBloqueo(hojaActual - 1);
                    }
                }
            }
        }, { passive: true });

        escenaLibro.addEventListener('click', (e) => {
            if (bloqueadoPorClickHoja) {
                e.stopPropagation();
            }
        }, true);
    }

    reproducirMusicaTarta();

    document.addEventListener('pointerdown', () => {
        if (etapaActual === 'tarta') {
            const audioTarta = document.getElementById('audio-tarta');
            if (audioTarta && audioTarta.paused) {
                reproducirMusicaTarta();
            }
        }
    }, { once: true });

    const btnSonido = document.getElementById('btn-sonido');
    if (btnSonido) {
        btnSonido.addEventListener('click', () => {
            musicaSilenciada = !musicaSilenciada;
            const audioTarta = document.getElementById('audio-tarta');
            const audioLibro = document.getElementById('audio-libro');

            if (audioTarta) {
                audioTarta.muted = musicaSilenciada;
                if (!musicaSilenciada && etapaActual === 'tarta') {
                    audioTarta.volume = VOLUMEN_TARTA;
                    if (audioTarta.paused) audioTarta.play().catch(() => {});
                }
            }
            if (audioLibro) {
                audioLibro.muted = musicaSilenciada;
                if (!musicaSilenciada && etapaActual === 'libro') {
                    audioLibro.volume = VOLUMEN_LIBRO;
                    if (audioLibro.paused) audioLibro.play().catch(() => {});
                }
            }

            btnSonido.textContent = musicaSilenciada ? '🔇' : '🔊';
            btnSonido.setAttribute('aria-pressed', String(musicaSilenciada));
            btnSonido.setAttribute('aria-label', musicaSilenciada ? 'Activar música' : 'Silenciar música');
        });
    }

    // Física orgánica de la llama al pasar el dedo/ratón
    const llama = document.getElementById('llama');
    let objetivoInclinacion = 0;
    let inclinacionActual = 0;

    llama.addEventListener('mousemove', (e) => {
        if (llama.classList.contains('apagada')) return;
        const rect = llama.getBoundingClientRect();
        const relX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        objetivoInclinacion = -relX * 26;
    });

    llama.addEventListener('mouseleave', () => {
        objetivoInclinacion = 0;
    });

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

const VOLUMEN_TARTA = 0.05;
const VOLUMEN_LIBRO = 0.01;

let musicaSilenciada = false;
let etapaActual = 'tarta';

function fadeVolumen(audio, destino, duracionMs = 600, alTerminar = null) {
    if (!audio) return;
    const inicio = audio.volume;
    const diferencia = destino - inicio;
    const t0 = performance.now();

    function paso(ahora) {
        const progreso = Math.min((ahora - t0) / duracionMs, 1);
        audio.volume = Math.max(0, Math.min(1, inicio + diferencia * progreso));
        if (progreso < 1) {
            requestAnimationFrame(paso);
        } else if (typeof alTerminar === 'function') {
            alTerminar();
        }
    }
    requestAnimationFrame(paso);
}

function reproducirMusicaTarta() {
    const audioTarta = document.getElementById('audio-tarta');
    const audioLibro = document.getElementById('audio-libro');
    if (!audioTarta) return;

    etapaActual = 'tarta';
    if (audioLibro && !audioLibro.paused) {
        audioLibro.pause();
    }

    audioTarta.muted = musicaSilenciada;
    audioTarta.volume = musicaSilenciada ? 0 : VOLUMEN_TARTA;
    audioTarta.play().catch(() => {});
}

function cambiarMusicaALibro() {
    const audioTarta = document.getElementById('audio-tarta');
    const audioLibro = document.getElementById('audio-libro');
    etapaActual = 'libro';

    if (!audioLibro) return;

    const iniciarLibro = () => {
        audioLibro.currentTime = 0;
        audioLibro.muted = musicaSilenciada;
        audioLibro.volume = 0;
        audioLibro.play().then(() => {
            if (!musicaSilenciada) {
                fadeVolumen(audioLibro, VOLUMEN_LIBRO, 900);
            }
        }).catch(() => {});
    };

    if (audioTarta && !audioTarta.paused) {
        fadeVolumen(audioTarta, 0, 500, () => {
            audioTarta.pause();
            iniciarLibro();
        });
    } else {
        iniciarLibro();
    }
}