<?php
/**
 * Crea conexiones PDO a la base de datos E-Bike Energy.
 */
class Conexion {
    private static $host = "localhost";
    private static $db   = "e_bike_bateria";
    private static $user = "root";
    private static $pass = "";

    /**
     * Abre una conexión MySQL con UTF-8, excepciones y resultados asociativos.
     *
     * @return PDO Conexión lista para ejecutar consultas.
     */
    public static function conectar() {
        try {
            $conexion = new PDO(
                "mysql:host=" . self::$host . ";dbname=" . self::$db . ";charset=utf8mb4",
                self::$user,
                self::$pass,
                [
                    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
                ]
            );
            return $conexion;
        } catch (PDOException $e) {
            die(json_encode(["status" => "error", "mensaje" => "Error de conexión: " . $e->getMessage()]));
        }
    }
}
?>
