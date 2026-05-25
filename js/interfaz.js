const parametros = new URLSearchParams(window.location.search);
let operacion = parametros.get('operacion') || 'suma';

const CLAVE_MEMORIA = 'calculadoraMatricesDatos';

const tituloOperacion = document.getElementById('titulo-operacion');
const instruccionOperacion = document.getElementById('instruccion-operacion');
const selectoresTamano = document.getElementById('selectores-tamano');
const accionesMemoria = document.getElementById('acciones-memoria');
const areaMatrices = document.getElementById('area-matrices');
const botonCalcular = document.getElementById('boton-calcular');
const botonLimpiar = document.getElementById('boton-limpiar');
const resultado = document.getElementById('resultado');
const tipoResultado = document.getElementById('tipo-resultado');
const botonesOperacion = document.querySelectorAll('.opcion-rapida');

const informacionOperaciones = {
    suma: {
        titulo: 'Suma de matrices',
        nombreCorto: 'Suma',
        simbolo: '+',
        dosMatrices: true,
        cuadrada: false,
        instruccion: 'Las matrices A y B deben tener el mismo número de filas y columnas.'
    },

    resta: {
        titulo: 'Resta de matrices',
        nombreCorto: 'Resta',
        simbolo: '−',
        dosMatrices: true,
        cuadrada: false,
        instruccion: 'Las matrices A y B deben tener el mismo número de filas y columnas.'
    },

    multiplicacion: {
        titulo: 'Multiplicación de matrices',
        nombreCorto: 'Multiplicación',
        simbolo: '×',
        dosMatrices: true,
        cuadrada: false,
        instruccion: 'El número de columnas de A debe coincidir con el número de filas de B.'
    },

    inversa: {
        titulo: 'Inversa de una matriz',
        nombreCorto: 'Inversa',
        simbolo: '',
        dosMatrices: false,
        cuadrada: true,
        instruccion: 'La matriz debe ser cuadrada y tener determinante diferente de cero.'
    },

    determinante: {
        titulo: 'Determinante de una matriz',
        nombreCorto: 'Determinante',
        simbolo: '',
        dosMatrices: false,
        cuadrada: true,
        instruccion: 'El determinante únicamente se calcula para matrices cuadradas.'
    },

    gauss: {
        titulo: 'Eliminación gaussiana',
        nombreCorto: 'Gauss',
        simbolo: '',
        dosMatrices: false,
        cuadrada: false,
        instruccion: 'Ingresa cualquier matriz para obtener su forma escalonada.'
    }
};

inicializarPagina();

/* =======================================================
   INICIALIZACIÓN Y CAMBIO DE OPERACIÓN
======================================================= */

function inicializarPagina() {
    configurarOperacion();
    configurarMenuInterno();

    botonCalcular.addEventListener('click', calcularOperacion);
    botonLimpiar.addEventListener('click', limpiarValores);
}

function configurarMenuInterno() {
    botonesOperacion.forEach(boton => {
        boton.addEventListener('click', () => {
            operacion = boton.dataset.operacion;

            const nuevaURL = new URL(window.location.href);
            nuevaURL.searchParams.set('operacion', operacion);
            window.history.replaceState({}, '', nuevaURL);

            configurarOperacion();
        });
    });
}

function configurarOperacion() {
    const configuracion = informacionOperaciones[operacion];

    tituloOperacion.textContent = configuracion.titulo;
    instruccionOperacion.textContent = configuracion.instruccion;
    tipoResultado.textContent = configuracion.nombreCorto;

    botonesOperacion.forEach(boton => {
        boton.classList.toggle(
            'activa',
            boton.dataset.operacion === operacion
        );
    });

    crearControlesDimension();
    crearMatrices();
    crearBotonesMemoria();
    limpiarResultado();
}

/* =======================================================
   CONTROLES DE FILAS Y COLUMNAS
======================================================= */

function crearControlesDimension() {
    if (operacion === 'multiplicacion') {
        selectoresTamano.innerHTML = `
            ${crearCampoDimension('Filas de A', 'filas-a', 2)}
            ${crearCampoDimension('Columnas de A / Filas de B', 'conexion', 2)}
            ${crearCampoDimension('Columnas de B', 'columnas-b', 2)}
            <button id="actualizar-tamano" class="boton-actualizar">
                Aplicar tamaño
            </button>
        `;
    } else if (informacionOperaciones[operacion].cuadrada) {
        selectoresTamano.innerHTML = `
            ${crearCampoDimension('Tamaño de la matriz', 'tamano', 3)}
            <button id="actualizar-tamano" class="boton-actualizar">
                Aplicar tamaño
            </button>
        `;
    } else {
        selectoresTamano.innerHTML = `
            ${crearCampoDimension('Filas', 'filas', 3)}
            ${crearCampoDimension('Columnas', 'columnas', 3)}
            <button id="actualizar-tamano" class="boton-actualizar">
                Aplicar tamaño
            </button>
        `;
    }

    document
        .getElementById('actualizar-tamano')
        .addEventListener('click', actualizarTamanoMatrices);

    const camposDimension = document.querySelectorAll('.campo-dimension');

    camposDimension.forEach(campo => {
        campo.addEventListener('keydown', evento => {
            if (evento.key === 'Enter') {
                actualizarTamanoMatrices();
            }
        });
    });
}

function crearCampoDimension(texto, id, valorInicial) {
    return `
        <div class="grupo-selector">
            <label for="${id}">${texto}:</label>
            <input
                type="number"
                id="${id}"
                class="campo-dimension"
                min="1"
                step="1"
                value="${valorInicial}"
            >
        </div>
    `;
}

function validarDimensionesIngresadas() {
    const campos = selectoresTamano.querySelectorAll('.campo-dimension');

    campos.forEach(campo => {
        const valor = Number(campo.value);

        if (!Number.isInteger(valor) || valor < 1) {
            throw new Error(
                'El número de filas y columnas debe ser un entero mayor o igual a 1.'
            );
        }
    });
}

function obtenerDimension(id) {
    return Number(document.getElementById(id).value);
}

function actualizarTamanoMatrices() {
    try {
        validarDimensionesIngresadas();

        const matricesActuales = leerMatricesVisibles();

        crearMatrices(matricesActuales);
        guardarMatricesDeOperacionActual();
        limpiarResultado();

    } catch (error) {
        mostrarError(error.message);
    }
}

/* =======================================================
   CREACIÓN VISUAL DE MATRICES
======================================================= */

function crearMatrices(valores = {}) {
    areaMatrices.innerHTML = '';

    if (operacion === 'multiplicacion') {
        const filasA = obtenerDimension('filas-a');
        const columnasA = obtenerDimension('conexion');
        const filasB = columnasA;
        const columnasB = obtenerDimension('columnas-b');

        areaMatrices.appendChild(
            crearBloqueMatriz('Matriz A', 'a', filasA, columnasA, valores.a)
        );

        areaMatrices.appendChild(crearSimbolo('×'));

        areaMatrices.appendChild(
            crearBloqueMatriz('Matriz B', 'b', filasB, columnasB, valores.b)
        );

        return;
    }

    if (informacionOperaciones[operacion].cuadrada) {
        const tamano = obtenerDimension('tamano');

        areaMatrices.appendChild(
            crearBloqueMatriz('Matriz A', 'a', tamano, tamano, valores.a)
        );

        return;
    }

    const filas = obtenerDimension('filas');
    const columnas = obtenerDimension('columnas');

    areaMatrices.appendChild(
        crearBloqueMatriz('Matriz A', 'a', filas, columnas, valores.a)
    );

    if (informacionOperaciones[operacion].dosMatrices) {
        areaMatrices.appendChild(
            crearSimbolo(informacionOperaciones[operacion].simbolo)
        );

        areaMatrices.appendChild(
            crearBloqueMatriz('Matriz B', 'b', filas, columnas, valores.b)
        );
    }
}

function crearBloqueMatriz(titulo, nombre, filas, columnas, valoresGuardados) {
    const bloque = document.createElement('div');
    bloque.classList.add('bloque-matriz');

    const encabezado = document.createElement('div');
    encabezado.classList.add('encabezado-matriz');

    const tituloMatriz = document.createElement('h2');
    tituloMatriz.textContent = titulo;

    const herramientas = document.createElement('div');
    herramientas.classList.add('herramientas-matriz');

    const botonIdentidad = document.createElement('button');
    botonIdentidad.classList.add('boton-mini');
    botonIdentidad.textContent = 'Llenar con identidad';

    if (filas !== columnas) {
        botonIdentidad.disabled = true;
        botonIdentidad.title =
            'La matriz identidad solamente puede utilizarse en matrices cuadradas.';
    }

    botonIdentidad.addEventListener('click', () => {
        llenarConIdentidad(nombre, filas, columnas);
    });

    herramientas.appendChild(botonIdentidad);
    encabezado.appendChild(tituloMatriz);
    encabezado.appendChild(herramientas);

    const matriz = document.createElement('div');
    matriz.classList.add('matriz');
    matriz.dataset.nombre = nombre;
    matriz.style.gridTemplateColumns = `repeat(${columnas}, 1fr)`;

    for (let i = 0; i < filas; i++) {
        for (let j = 0; j < columnas; j++) {
            const celda = document.createElement('input');

            celda.type = 'number';
            celda.step = 'any';
            celda.placeholder = '0';
            celda.classList.add('celda-matriz');
            celda.dataset.fila = i;
            celda.dataset.columna = j;
            celda.dataset.matriz = nombre;

            if (
                valoresGuardados &&
                valoresGuardados[i] &&
                valoresGuardados[i][j] !== undefined
            ) {
                celda.value = valoresGuardados[i][j];
            }

            celda.addEventListener('focus', () => {
                if (celda.value === '0') {
                    celda.value = '';
                }

             celda.select();
            });

            celda.addEventListener('input', guardarMatricesDeOperacionActual);

            celda.addEventListener('keydown', evento => {
                moverConFlechas(evento, celda);
            });

            matriz.appendChild(celda);
        }
    }

    bloque.appendChild(encabezado);
    bloque.appendChild(matriz);

    return bloque;
}

function crearSimbolo(simbolo) {
    const elemento = document.createElement('div');

    elemento.classList.add('simbolo-operacion');
    elemento.textContent = simbolo;

    return elemento;
}
function moverConFlechas(evento, celdaActual) {
    const teclasPermitidas = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];

    if (!teclasPermitidas.includes(evento.key)) {
        return;
    }

    evento.preventDefault();

    const nombreMatriz = celdaActual.dataset.matriz;
    const filaActual = Number(celdaActual.dataset.fila);
    const columnaActual = Number(celdaActual.dataset.columna);

    let nuevaFila = filaActual;
    let nuevaColumna = columnaActual;

    if (evento.key === 'ArrowUp') {
        nuevaFila--;
    }

    if (evento.key === 'ArrowDown') {
        nuevaFila++;
    }

    if (evento.key === 'ArrowLeft') {
        nuevaColumna--;
    }

    if (evento.key === 'ArrowRight') {
        nuevaColumna++;
    }

    const siguienteCelda = document.querySelector(
        `.celda-matriz[data-matriz="${nombreMatriz}"][data-fila="${nuevaFila}"][data-columna="${nuevaColumna}"]`
    );

    if (siguienteCelda) {
        siguienteCelda.focus();
    }
}
function llenarConIdentidad(nombre, filas, columnas) {
    if (filas !== columnas) {
        mostrarError(
            'La matriz identidad solamente puede utilizarse en matrices cuadradas.'
        );
        return;
    }

    const contenedor = document.querySelector(
        `.matriz[data-nombre="${nombre}"]`
    );

    const celdas = contenedor.querySelectorAll('.celda-matriz');

    celdas.forEach(celda => {
        const fila = Number(celda.dataset.fila);
        const columna = Number(celda.dataset.columna);

        celda.value = fila === columna ? 1 : 0;
    });

    guardarMatricesDeOperacionActual();
    limpiarResultado();
}

/* =======================================================
   LECTURA DE MATRICES VISIBLES
======================================================= */

function leerMatricesVisibles() {
    const matrices = {};

    const matrizAVisible = document.querySelector('.matriz[data-nombre="a"]');
    const matrizBVisible = document.querySelector('.matriz[data-nombre="b"]');

    if (matrizAVisible) {
        matrices.a = leerMatrizDesdeCeldasVisibles('a');
    }

    if (matrizBVisible) {
        matrices.b = leerMatrizDesdeCeldasVisibles('b');
    }

    return matrices;
}

function leerMatrizDesdeCeldasVisibles(nombre) {
    const contenedor = document.querySelector(
        `.matriz[data-nombre="${nombre}"]`
    );

    if (!contenedor) {
        return null;
    }

    const filas = contarFilasVisibles(contenedor);
    const columnas = contarColumnasVisibles(contenedor);
    const matriz = [];

    for (let i = 0; i < filas; i++) {
        const fila = [];

        for (let j = 0; j < columnas; j++) {
            const celda = contenedor.querySelector(
                `.celda-matriz[data-fila="${i}"][data-columna="${j}"]`
            );

            const texto = celda.value.trim();
            const valor = texto === '' ? 0 : Number(texto);

            if (!Number.isFinite(valor)) {
                throw new Error(
                    'Todos los espacios deben contener números válidos.'
                );
            }

            fila.push(valor);
        }

        matriz.push(fila);
    }

    return matriz;
}

function contarFilasVisibles(contenedor) {
    if (!contenedor) {
        return 0;
    }

    const celdas = contenedor.querySelectorAll('.celda-matriz');
    let maxFila = -1;

    celdas.forEach(celda => {
        const fila = Number(celda.dataset.fila);

        if (fila > maxFila) {
            maxFila = fila;
        }
    });

    return maxFila + 1;
}

function contarColumnasVisibles(contenedor) {
    if (!contenedor) {
        return 0;
    }

    const celdas = contenedor.querySelectorAll('.celda-matriz');
    let maxColumna = -1;

    celdas.forEach(celda => {
        const columna = Number(celda.dataset.columna);

        if (columna > maxColumna) {
            maxColumna = columna;
        }
    });

    return maxColumna + 1;
}

/* =======================================================
   LECTURA DE MATRICES SEGÚN EL TAMAÑO ELEGIDO
======================================================= */

function leerMatriz(nombre) {
    const contenedor = document.querySelector(
        `.matriz[data-nombre="${nombre}"]`
    );

    if (!contenedor) {
        return null;
    }

    const filas = obtenerNumeroFilas(nombre);
    const columnas = obtenerNumeroColumnas(nombre);
    const matriz = [];

    for (let i = 0; i < filas; i++) {
        const fila = [];

        for (let j = 0; j < columnas; j++) {
            const celda = contenedor.querySelector(
                `.celda-matriz[data-fila="${i}"][data-columna="${j}"]`
            );

            if (!celda) {
                throw new Error(
                    'El tamaño indicado no coincide con las celdas visibles. Presiona "Aplicar tamaño" nuevamente.'
                );
            }

            const texto = celda.value.trim();
            const valor = texto === '' ? 0 : Number(texto);

            if (!Number.isFinite(valor)) {
                throw new Error(
                    'Todos los espacios deben contener números válidos.'
                );
            }

            fila.push(valor);
        }

        matriz.push(fila);
    }

    return matriz;
}

function obtenerNumeroFilas(nombre) {
    if (operacion === 'multiplicacion') {
        return nombre === 'a'
            ? obtenerDimension('filas-a')
            : obtenerDimension('conexion');
    }

    if (informacionOperaciones[operacion].cuadrada) {
        return obtenerDimension('tamano');
    }

    return obtenerDimension('filas');
}

function obtenerNumeroColumnas(nombre) {
    if (operacion === 'multiplicacion') {
        return nombre === 'a'
            ? obtenerDimension('conexion')
            : obtenerDimension('columnas-b');
    }

    if (informacionOperaciones[operacion].cuadrada) {
        return obtenerDimension('tamano');
    }

    return obtenerDimension('columnas');
}

/* =======================================================
   SINCRONIZAR TAMAÑO ANTES DE CALCULAR
======================================================= */

function sincronizarTamanoAntesDeCalcular() {
    const matrizA = document.querySelector('.matriz[data-nombre="a"]');

    if (!matrizA) {
        crearMatrices();
        return;
    }

    const filasActualesA = contarFilasVisibles(matrizA);
    const columnasActualesA = contarColumnasVisibles(matrizA);

    let necesitaActualizar = false;

    if (operacion === 'multiplicacion') {
        const filasA = obtenerDimension('filas-a');
        const columnasA = obtenerDimension('conexion');
        const filasB = columnasA;
        const columnasB = obtenerDimension('columnas-b');

        const matrizB = document.querySelector('.matriz[data-nombre="b"]');
        const filasActualesB = contarFilasVisibles(matrizB);
        const columnasActualesB = contarColumnasVisibles(matrizB);

        necesitaActualizar =
            filasActualesA !== filasA ||
            columnasActualesA !== columnasA ||
            filasActualesB !== filasB ||
            columnasActualesB !== columnasB;

    } else if (informacionOperaciones[operacion].cuadrada) {
        const tamano = obtenerDimension('tamano');

        necesitaActualizar =
            filasActualesA !== tamano ||
            columnasActualesA !== tamano;

    } else {
        const filas = obtenerDimension('filas');
        const columnas = obtenerDimension('columnas');

        necesitaActualizar =
            filasActualesA !== filas ||
            columnasActualesA !== columnas;
    }

    if (necesitaActualizar) {
        const valoresActuales = leerMatricesVisibles();
        crearMatrices(valoresActuales);
    }
}

/* =======================================================
   GUARDADO Y RECUPERACIÓN DE MATRICES
======================================================= */

function obtenerMemoria() {
    const datos = localStorage.getItem(CLAVE_MEMORIA);

    if (!datos) {
        return {
            operaciones: {}
        };
    }

    try {
        return JSON.parse(datos);
    } catch {
        return {
            operaciones: {}
        };
    }
}

function guardarMatricesDeOperacionActual() {
    try {
        const memoria = obtenerMemoria();

        memoria.operaciones[operacion] = {
            a: leerMatrizDesdeCeldasVisibles('a'),
            b: document.querySelector('.matriz[data-nombre="b"]')
                ? leerMatrizDesdeCeldasVisibles('b')
                : null,
            fecha: Date.now()
        };

        localStorage.setItem(CLAVE_MEMORIA, JSON.stringify(memoria));
        crearBotonesMemoria();

    } catch (error) {
        mostrarError(error.message);
    }
}

function crearBotonesMemoria() {
    accionesMemoria.innerHTML = '';

    const titulo = document.createElement('p');
    titulo.classList.add('titulo-memoria');
    titulo.textContent = 'Reutilizar valores ingresados anteriormente:';

    accionesMemoria.appendChild(titulo);

    if (informacionOperaciones[operacion].dosMatrices) {
        crearBotonParaDosMatrices();
    } else {
        crearBotonesParaUnaMatriz();
    }
}

function crearBotonParaDosMatrices() {
    const fuente = buscarUltimaOperacionConDosMatrices();
    const boton = document.createElement('button');

    boton.classList.add('boton-memoria');

    if (!fuente) {
        boton.textContent = 'No hay matrices A y B guardadas';
        boton.disabled = true;
    } else {
        const nombreFuente = informacionOperaciones[fuente.nombre].nombreCorto;

        boton.textContent = `Usar matrices A y B de ${nombreFuente}`;

        boton.addEventListener('click', () => {
            cargarDosMatrices(fuente.datos.a, fuente.datos.b);
        });
    }

    accionesMemoria.appendChild(boton);
}

function crearBotonesParaUnaMatriz() {
    const fuenteA = buscarUltimaMatrizGuardada('a');
    const fuenteB = buscarUltimaMatrizGuardada('b');

    const botonA = document.createElement('button');
    botonA.classList.add('boton-memoria');

    if (!fuenteA) {
        botonA.textContent = 'No hay Matriz A guardada';
        botonA.disabled = true;
    } else {
        const origenA = informacionOperaciones[fuenteA.nombre].nombreCorto;

        botonA.textContent = `Llenar con Matriz A de ${origenA}`;

        botonA.addEventListener('click', () => {
            cargarUnaMatriz(fuenteA.datos.a);
        });
    }

    const botonB = document.createElement('button');
    botonB.classList.add('boton-memoria');

    if (!fuenteB) {
        botonB.textContent = 'No hay Matriz B guardada';
        botonB.disabled = true;
    } else {
        const origenB = informacionOperaciones[fuenteB.nombre].nombreCorto;

        botonB.textContent = `Llenar con Matriz B de ${origenB}`;

        botonB.addEventListener('click', () => {
            cargarUnaMatriz(fuenteB.datos.b);
        });
    }

    accionesMemoria.appendChild(botonA);
    accionesMemoria.appendChild(botonB);
}

function buscarUltimaOperacionConDosMatrices() {
    const memoria = obtenerMemoria();

    const operacionesDisponibles = Object.entries(memoria.operaciones)
        .filter(([nombre, datos]) => {
            return (
                nombre !== operacion &&
                datos.a &&
                datos.b &&
                informacionOperaciones[nombre] &&
                informacionOperaciones[nombre].dosMatrices
            );
        })
        .sort((primera, segunda) => segunda[1].fecha - primera[1].fecha);

    if (operacionesDisponibles.length === 0) {
        return null;
    }

    return {
        nombre: operacionesDisponibles[0][0],
        datos: operacionesDisponibles[0][1]
    };
}

function buscarUltimaMatrizGuardada(nombreMatriz) {
    const memoria = obtenerMemoria();

    const operacionesDisponibles = Object.entries(memoria.operaciones)
        .filter(([nombre, datos]) => {
            return (
                nombre !== operacion &&
                informacionOperaciones[nombre] &&
                datos[nombreMatriz]
            );
        })
        .sort((primera, segunda) => segunda[1].fecha - primera[1].fecha);

    if (operacionesDisponibles.length === 0) {
        return null;
    }

    return {
        nombre: operacionesDisponibles[0][0],
        datos: operacionesDisponibles[0][1]
    };
}

function cargarDosMatrices(matrizA, matrizB) {
    try {
        if (!matrizA || !matrizB) {
            throw new Error('No hay dos matrices guardadas para cargar.');
        }

        if (operacion === 'multiplicacion') {
            if (matrizA[0].length !== matrizB.length) {
                throw new Error(
                    'Las matrices guardadas no son compatibles para multiplicación.'
                );
            }

            document.getElementById('filas-a').value = matrizA.length;
            document.getElementById('conexion').value = matrizA[0].length;
            document.getElementById('columnas-b').value = matrizB[0].length;

        } else {
            const mismasFilas = matrizA.length === matrizB.length;
            const mismasColumnas = matrizA[0].length === matrizB[0].length;

            if (!mismasFilas || !mismasColumnas) {
                throw new Error(
                    'Las matrices guardadas no tienen el mismo tamaño para esta operación.'
                );
            }

            document.getElementById('filas').value = matrizA.length;
            document.getElementById('columnas').value = matrizA[0].length;
        }

        crearMatrices({
            a: matrizA,
            b: matrizB
        });

        guardarMatricesDeOperacionActual();
        limpiarResultado();

    } catch (error) {
        mostrarError(error.message);
    }
}

function cargarUnaMatriz(matrizGuardada) {
    try {
        if (!matrizGuardada) {
            throw new Error('No existe una matriz guardada para cargar.');
        }

        const filas = matrizGuardada.length;
        const columnas = matrizGuardada[0].length;

        if (informacionOperaciones[operacion].cuadrada) {
            if (filas !== columnas) {
                throw new Error(
                    'La matriz seleccionada no es cuadrada y no puede utilizarse en esta operación.'
                );
            }

            document.getElementById('tamano').value = filas;

        } else {
            document.getElementById('filas').value = filas;
            document.getElementById('columnas').value = columnas;
        }

        crearMatrices({
            a: matrizGuardada
        });

        guardarMatricesDeOperacionActual();
        limpiarResultado();

    } catch (error) {
        mostrarError(error.message);
    }
}

/* =======================================================
   CÁLCULOS Y RESULTADOS
======================================================= */

function calcularOperacion() {
    try {
        validarDimensionesIngresadas();
        sincronizarTamanoAntesDeCalcular();

        const matrizA = leerMatriz('a');
        let respuesta;

        guardarMatricesDeOperacionActual();

        switch (operacion) {
            case 'suma':
                respuesta = sumarMatrices(matrizA, leerMatriz('b'));
                mostrarMatrizResultado(respuesta);
                break;

            case 'resta':
                respuesta = restarMatrices(matrizA, leerMatriz('b'));
                mostrarMatrizResultado(respuesta);
                break;

            case 'multiplicacion':
                respuesta = multiplicarMatrices(matrizA, leerMatriz('b'));
                mostrarMatrizResultado(respuesta);
                break;

            case 'inversa':
                respuesta = calcularInversa(matrizA);
                mostrarMatrizResultado(respuesta);
                break;

            case 'determinante':
                respuesta = calcularDeterminante(matrizA);
                mostrarNumeroResultado(respuesta);
                break;

            case 'gauss':
                respuesta = eliminacionGaussiana(matrizA);
                mostrarMatrizResultado(respuesta);
                break;

            default:
                throw new Error('La operación seleccionada no es válida.');
        }

    } catch (error) {
        mostrarError(error.message);
    }
}

function mostrarMatrizResultado(matriz) {
    resultado.className = '';

    const contenedor = document.createElement('div');
    contenedor.classList.add('matriz-resultado');
    contenedor.style.gridTemplateColumns = `repeat(${matriz[0].length}, 1fr)`;

    matriz.forEach(fila => {
        fila.forEach(valor => {
            const celda = document.createElement('div');

            celda.classList.add('celda-resultado');
            celda.textContent = valor;

            contenedor.appendChild(celda);
        });
    });

    resultado.innerHTML = '';
    resultado.appendChild(contenedor);
}

function mostrarNumeroResultado(numero) {
    resultado.className = 'resultado-numero';
    resultado.textContent = numero;
}

function mostrarError(mensaje) {
    resultado.className = 'mensaje-error';
    resultado.textContent = mensaje;
}

function limpiarResultado() {
    resultado.className = 'resultado-vacio';
    resultado.textContent = 'Aquí aparecerá el resultado de la operación.';
}

function limpiarValores() {
    const celdas = document.querySelectorAll('.celda-matriz');

    celdas.forEach(celda => {
        celda.value = '';
    });

    guardarMatricesDeOperacionActual();
    limpiarResultado();
}