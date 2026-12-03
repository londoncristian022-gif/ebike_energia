# E-Bike Energy

Sistema web para la gestión y analítica de flota E-Bike Energy.

## Estructura del proyecto

- `api/api.php`: API JSON.
- `config/conexion.php`: conexión PDO a `e_bike_bateria` (mismo nombre y uso de minúsculas que en `ems_base.sql`).
- `controllers/`: autenticación, operaciones y alta de baterías.
- `public/`: interfaz HTML, CSS y JavaScript; las librerías de gráficas y PDF están en `public/js/vendor/`.
- `ems_base.sql`: esquema SQL con tablas, datos de demostración y procedimientos almacenados.
- `docs/`: manuales de usuario y técnico.

## Ejecución local

1. Configure Apache/PHP y MySQL o MariaDB en XAMPP, Laragon u otro entorno compatible.
2. Importe `ems_base.sql`.
3. Revise el host, la base de datos, el usuario y la contraseña en `config/conexion.php`.
4. Sirva la carpeta del proyecto y abra `http://localhost/ebike_energia/`. `index.php` redirige a `public/index.html`.

## Perfiles y módulos

- **Cliente:** consulta la batería asignada a su cuenta, con SOC, SOH, temperatura, estado y autonomía estimada.
- **Administrador:** consulta el panel, inventario de baterías, sesiones de carga, registros de energía, alertas y reportes; también puede registrar baterías, cargas y energía.
- No existe un perfil operador. El proyecto no ofrece funciones de edición/eliminación de estos registros ni administración de usuarios o estaciones.

Parte del panel y de las tarjetas de energía y alertas contiene cifras ilustrativas. El manual de usuario distingue esos valores de los datos consultados a la API.

## Documentación

- [Manual de usuario por roles](docs/manual_usuario_por_roles.md): acceso, permisos, tareas por pantalla, descargas y solución de problemas.
- [Manual de instalación y técnico](docs/manual_instalacion_y_tecnico.md): arquitectura, configuración, esquema, API, seguridad y limitaciones.
- Los documentos Word se generan con `skills/manuales/scripts/md_to_docx.py`; las instrucciones están en `skills/manuales/SKILL.md`.

## Notas

- `ems_base.sql` crea las cuentas de demostración y `public/index.html` muestra sus credenciales en el formulario de acceso. Retírelas o reemplácelas antes de desplegar el sistema; no son cuentas de producción.
- El rol operador no está implementado; los roles actuales son administrador y cliente.
- Consulte `docs/manual_usuario_por_roles.md` y `docs/manual_instalacion_y_tecnico.md` para permisos, API y limitaciones conocidas.
