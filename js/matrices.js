/* =======================================================
   SUMA DE MATRICES
======================================================= */

function sumarMatrices(matrizA, matrizB) {
    return matrizA.map((fila, i) =>
        fila.map((valor, j) => limpiarNumero(valor + matrizB[i][j]))
    );
}

/* =======================================================
   RESTA DE MATRICES
======================================================= */

function restarMatrices(matrizA, matrizB) {
    return matrizA.map((fila, i) => 
        fila.map((valor, j) => limpiarNumero(valor - matrizB[i][j]))
    );
}

/* =======================================================
   MULTIPLICACIÓN DE MATRICES
======================================================= */

function multiplicarMatrices(matrizA, matrizB) {
    const filasA = matrizA.length;
    const columnasA = matrizA[0].length;
    const columnasB = matrizB[0].length;

    const resultado = [];

    for (let i = 0; i < filasA; i++) {
        const filaResultado = [];

        for (let j = 0; j < columnasB; j++) {
            let suma = 0;

            for (let k = 0; k < columnasA; k++) {
                suma += matrizA[i][k] * matrizB[k][j];
            }

            filaResultado.push(limpiarNumero(suma));
        }

        resultado.push(filaResultado);
    }

    return resultado;
}

/* =======================================================
   DETERMINANTE DE UNA MATRIZ
======================================================= */

function calcularDeterminante(matriz) {
    if (matriz.length !== matriz[0].length) {
        throw new Error(
            'El determinante solamente puede calcularse en matrices cuadradas.'
        );
    }

    const n = matriz.length;
    const copia = matriz.map(fila => [...fila]);
    let determinante = 1;

    for (let i = 0; i < n; i++) {
        let filaPivote = i;

        for (let j = i + 1; j < n; j++) {
            if (Math.abs(copia[j][i]) > Math.abs(copia[filaPivote][i])) {
                filaPivote = j;
            }
        }

        if (Math.abs(copia[filaPivote][i]) < 1e-10) {
            return 0;
        }

        if (filaPivote !== i) {
            [copia[i], copia[filaPivote]] = [copia[filaPivote], copia[i]];
            determinante *= -1;
        }

        const pivote = copia[i][i];
        determinante *= pivote;

        for (let j = i + 1; j < n; j++) {
            const factor = copia[j][i] / pivote;

            for (let k = i; k < n; k++) {
                copia[j][k] -= factor * copia[i][k];
            }
        }
    }

    return limpiarNumero(determinante);
}

/* =======================================================
   INVERSA DE UNA MATRIZ
======================================================= */

function calcularInversa(matriz) {
    if (matriz.length !== matriz[0].length) {
        throw new Error(
            'La inversa solamente puede calcularse en matrices cuadradas.'
        );
    }

    const n = matriz.length;

    const aumentada = matriz.map((fila, i) => [
        ...fila,
        ...Array.from({ length: n }, (_, j) => i === j ? 1 : 0)
    ]);

    for (let i = 0; i < n; i++) {
        let filaPivote = i;

        for (let j = i; j < n; j++) {
            if (Math.abs(aumentada[j][i]) > Math.abs(aumentada[filaPivote][i])) {
                filaPivote = j;
            }
        }

        if (Math.abs(aumentada[filaPivote][i]) < 1e-10) {
            throw new Error(
                'La matriz no tiene inversa porque su determinante es cero.'
            );
        }

        if (filaPivote !== i) {
            [aumentada[i], aumentada[filaPivote]] =
                [aumentada[filaPivote], aumentada[i]];
        }

        const pivote = aumentada[i][i];

        aumentada[i] = aumentada[i].map(valor => valor / pivote);

        for (let j = 0; j < n; j++) {
            if (j !== i) {
                const factor = aumentada[j][i];

                aumentada[j] = aumentada[j].map(
                    (valor, k) => valor - factor * aumentada[i][k]
                );
            }
        }
    }

    return aumentada.map(fila =>
        fila.slice(n).map(valor => limpiarNumero(valor))
    );
}

/* =======================================================
   ELIMINACIÓN GAUSSIANA
======================================================= */

function eliminacionGaussiana(matriz) {
    const resultado = matriz.map(fila => [...fila]);
    const filas = resultado.length;
    const columnas = resultado[0].length;

    let filaActual = 0;

    for (
        let columna = 0;
        columna < columnas && filaActual < filas;
        columna++
    ) {
        let filaPivote = filaActual;

        for (let i = filaActual; i < filas; i++) {
            if (
                Math.abs(resultado[i][columna]) >
                Math.abs(resultado[filaPivote][columna])
            ) {
                filaPivote = i;
            }
        }

        if (Math.abs(resultado[filaPivote][columna]) < 1e-10) {
            continue;
        }

        if (filaPivote !== filaActual) {
            [resultado[filaActual], resultado[filaPivote]] =
                [resultado[filaPivote], resultado[filaActual]];
        }

        const pivote = resultado[filaActual][columna];

        resultado[filaActual] = resultado[filaActual].map(
            valor => valor / pivote
        );

        for (let i = filaActual + 1; i < filas; i++) {
            const factor = resultado[i][columna];

            resultado[i] = resultado[i].map(
                (valor, j) => valor - factor * resultado[filaActual][j]
            );
        }

        filaActual++;
    }

    return resultado.map(fila =>
        fila.map(valor => limpiarNumero(valor))
    );
}

/* =======================================================
   LIMPIEZA DE DECIMALES
======================================================= */

function limpiarNumero(numero) {
    if (Math.abs(numero) < 1e-10) {
        return 0;
    }

    return Number(numero.toFixed(4));
}