<?php

/**
 * Obtiene los nombres de columna de una tabla permitida para reconocer el esquema.
 *
 * @param PDO    $conexion Conexión activa a la base de datos.
 * @param string $tabla    Tabla cuyo esquema se consulta.
 * @return string[] Nombres de columna devueltos por MySQL.
 * @throws InvalidArgumentException Si la tabla no está en la lista permitida.
 */
function obtenerColumnasTabla($conexion, string $tabla) {
    $tablasPermitidas = [
        'baterias',
        'bicicletas',
        'estaciones',
        'usuarios',
        'historial_cargas',
        'registro_energia',
        'alertas'
    ];
    if (!in_array($tabla, $tablasPermitidas, true)) {
        throw new InvalidArgumentException('Tabla no permitida.');
    }

    $consulta = $conexion->query("SHOW COLUMNS FROM `$tabla`");
    return array_column($consulta->fetchAll(), 'Field');
}
