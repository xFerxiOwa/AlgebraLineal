const tarjetas = document.querySelectorAll('.tarjeta-operacion');

tarjetas.forEach((tarjeta) => {
    tarjeta.addEventListener('click', () => {
        const operacion = tarjeta.dataset.operacion;
        window.location.href = `operaciones.html?operacion=${operacion}`;
    });
});