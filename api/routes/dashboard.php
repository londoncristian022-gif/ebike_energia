<?php

/**
 * Atiende las consultas administrativas del panel de control.
 *
 * @param string   $action                Acción solicitada por la API.
 * @param string   $method                Método HTTP de la solicitud.
 * @param callable $exigirAdministrador   Validador de acceso para administradores.
 * @return void Finaliza la solicitud cuando responde la acción `resumen`.
 */
function manejarRutasDashboard(string $action, string $method, callable $exigirAdministrador): void
{
    // Ruta para el resumen del panel de control
    if ($action === 'resumen') {
        $exigirAdministrador();
        $conexionBD = Conexion::conectar();
        $resumen = obtenerResumenEnergia($conexionBD);
        echo json_encode([
            'status' => 'success',
            'data' => $resumen
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }
}
