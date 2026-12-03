/** Funciones cliente para las acciones de autenticación e inventario de la API. */
const API_URL = '../api/api.php';

/**
 * Envía las credenciales a la API e inicia una sesión en el servidor.
 * @param {string} email Correo de la cuenta.
 * @param {string} password Contraseña de la cuenta.
 * @returns {Promise<object>} Resultado de autenticación o detalle del error.
 */
async function loginAPI(email, password) {
    try {
        const response = await fetch(`${API_URL}?action=login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const resultado = await response.json();

        if (!response.ok && resultado.status === 'success') {
            throw new Error(`Error HTTP: ${response.status}`);
        }

        return resultado;
    } catch (error) {
        console.error('Error durante el inicio de sesión:', error);
        return {
            status: 'error',
            message: error.message || 'No se pudo conectar con el servidor de autenticación.'
        };
    }
}

/**
 * Obtiene el estado de la sesión y el rol guardado en PHP.
 * @returns {Promise<object|null>} Estado y usuario autenticado; null si falla la consulta.
 */
async function obtenerSesionActualAPI() {
    try {
        const response = await fetch(`${API_URL}?action=sesion_actual`);
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error('Error al consultar la sesión actual:', error);
        return null;
    }
}

/**
 * Cierra la sesión PHP activa.
 * @returns {Promise<object>} Respuesta de cierre exitoso.
 * @throws {Error} Si el servidor no confirma el cierre.
 */
async function cerrarSesionAPI() {
    const response = await fetch(`${API_URL}?action=cerrar_sesion`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}'
    });
    const resultado = await response.json();

    if (!response.ok || resultado.status !== 'success') {
        throw new Error(resultado.message || `Error HTTP al cerrar sesión: ${response.status}`);
    }

    return resultado;
}

/**
 * Obtiene el código siguiente y las bicicletas disponibles para el formulario.
 * @returns {Promise<object>} Respuesta de la API o estado de error.
 */
async function obtenerDatosModalBateria() {
    try {
        const res = await fetch(`${API_URL}?action=datos_formulario_bateria`);
        return await res.json();
    } catch (error) {
        console.error('Error al obtener datos del modal:', error);
        return { status: 'error' };
    }
}

/**
 * Obtiene el inventario de baterías para la tabla.
 * @returns {Promise<object>} Resultado con la lista o un arreglo vacío si falla.
 */
async function obtenerBaterias() {
    try {
        const res = await fetch(`${API_URL}?action=listar_baterias`);
        return await res.json();
    } catch (error) {
        console.error('Error al obtener inventario:', error);
        return { status: 'error', data: [] };
    }
}

/**
 * Consulta y normaliza el inventario para tolerar alias de esquemas conocidos.
 * @returns {Promise<object|null>} Respuesta normalizada con total y datos, o null si falla.
 */
async function obtenerListaBateriasAPI() {
    try {
        const response = await fetch(`${API_URL}?action=listar_baterias`);
        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
        }

        const respuesta = await response.json();
        const filas = Array.isArray(respuesta.data)
            ? respuesta.data
            : Array.isArray(respuesta.data?.baterias)
                ? respuesta.data.baterias
                : Array.isArray(respuesta.baterias)
                    ? respuesta.baterias
                    : null;

        if (respuesta.status !== 'success' || !filas) {
            throw new Error(respuesta.message || respuesta.mensaje || 'Formato de respuesta de inventario no válido.');
        }

        const totalRecibido = respuesta.total ?? respuesta.data?.total;
        return {
            ...respuesta,
            total: Number.isInteger(Number(totalRecibido)) ? Number(totalRecibido) : filas.length,
            data: filas.map((bateria) => ({
                ...bateria,
                codigo: bateria.codigo ?? bateria.codigo_bateria,
                bicicleta: bateria.bicicleta ?? bateria.codigo_bicicleta,
                soc: bateria.soc ?? bateria.nivel_carga
            }))
        };
    } catch (error) {
        console.error('Error en obtenerListaBateriasAPI:', error);
        return null;
    }
}

/**
 * Envía una batería nueva a la API.
 * @param {object} datos Campos de batería enviados en formato JSON.
 * @returns {Promise<object>} Respuesta de la API o un resultado de error.
 */
async function registrarNuevaBateria(datos) {
    try {
        const res = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });
        return await res.json();
    } catch (error) {
        console.error('Error al guardar batería:', error);
        return { status: 'error', message: 'Error de conexión con el servidor' };
    }
}

/**
 * Obtiene los datos del servidor para inicializar el formulario de batería.
 * @returns {Promise<object|null>} Datos del formulario o null si falla la solicitud.
 */
async function obtenerDatosFormularioBateria() {
    try {
        const response = await fetch('../api/api.php?action=datos_formulario_bateria');
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error('Error al conectar con la API:', error);
        return null;
    }
}

/**
 * Envía el formulario de una batería nueva a la API.
 * @param {object} datosFormulario Campos del formulario codificados como JSON.
 * @returns {Promise<object>} Respuesta de la API o un resultado de error.
 */
async function guardarBateriaAPI(datosFormulario) {
    try {
        const response = await fetch(`${API_URL}?action=guardar_bateria`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(datosFormulario)
        });

        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error('Error al guardar la batería:', error);
        return { status: 'error', message: 'No se pudo conectar con el servidor.' };
    }
}
