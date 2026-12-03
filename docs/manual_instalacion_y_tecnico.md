# Manual de instalación y técnico — E-Bike Energy

## 1. Arquitectura del proyecto

La aplicación usa PHP para el punto de entrada JSON y la lógica de negocio, JavaScript/HTML/CSS para la interfaz y PDO para acceder a MySQL/MariaDB.

No hay un paso de compilación del frontend ni un gestor de dependencias PHP configurado en el repositorio. La aplicación se sirve desde Apache/PHP y carga sus bibliotecas de navegador desde archivos locales.

El diagrama resume los componentes y el recorrido real de una solicitud en el repositorio:

![Diagrama de arquitectura de E-Bike Energy](img/diagrama_arquitectura.png)


### Estructura de carpetas

```text
api/api.php                         Enrutador JSON
api/routes/                         Manejadores de autenticación, baterías,
                                    panel, reportes y energía
config/conexion.php                 Configuración y conexión PDO
controllers/autenticacion.php       Sesión, roles y verificación de credenciales
controllers/operaciones.php         Consultas, resúmenes y reportes
controllers/operaciones/            Consultas SQL, reportes y esquema
controllers/registrobicicleta.php   Alta de baterías
public/index.html                   Aplicación de una página
public/css/index.css                Estilos
public/js/api.js                    Cliente de la API
public/js/ui.js                     Navegación y permisos de interfaz
public/js/main.js                   Carga de datos, gráficas y exportaciones
public/js/vendor/                   Chart.js, jsPDF, AutoTable y licencias
ems_base.sql                        Único script de esquema y datos iniciales
docs/                               Manuales Markdown y Word
skills/manuales/                    Reglas y conversor de documentación
README.md                            Guía breve
skills/manuales/                    Reglas, prompt y conversor de documentación
index.php                           Redirige a public/index.html
```

## 2. Requisitos de instalación

Se necesita un servidor web con PHP, extensiones `pdo_mysql`, `json` y `mbstring`, y MySQL o MariaDB con soporte para columnas generadas y procedimientos almacenados. XAMPP o Laragon pueden usarse como entornos locales Apache/PHP, pero el repositorio no fija versiones mínimas ni documenta una matriz de compatibilidad: [PENDIENTE DE CONFIRMACIÓN: versiones de PHP, MySQL/MariaDB y servidor web probadas y soportadas].

Las dependencias de navegador se distribuyen localmente en `public/js/vendor/`:

| Librería | Versión | Uso |
|---|---:|---|
| Chart.js | 4.4.7 | Gráficas en pantalla y gráficos incluidos en el PDF. |
| jsPDF | 4.2.1 | Creación del PDF en el navegador. |
| jsPDF-AutoTable | 5.0.9 | Tablas paginadas dentro del PDF. |

Los avisos de licencia están en `public/js/vendor/LICENSES.md`. El proyecto no necesita un CDN para esas tres librerías. Para regenerar Word se requiere Python y `python-docx` instalado en el entorno de ejecución.

## 3. Configuración y despliegue de la base de datos

1. Inicie Apache y MySQL/MariaDB desde XAMPP, Laragon u otro entorno compatible.
2. Importe el único archivo `ems_base.sql` en phpMyAdmin o mediante el cliente SQL. El script crea y selecciona `e_bike_bateria`, tablas, datos de ejemplo y procedimientos almacenados.
3. Revise `config/conexion.php`. Actualmente define host `localhost`, base `e_bike_bateria`, usuario `root` y contraseña vacía. El nombre coincide exactamente con el del script SQL.
4. Coloque el proyecto bajo la raíz del servidor. En esta instalación, `index.php` redirige a `public/index.html`; la ruta local de ejemplo es `http://localhost/ebike_energia/`.

Credenciales iniciales de demostración declaradas en SQL e interfaz:

- Administrador: `admin@ebike.com` / `admin123`
- Cliente: `cliente@ebike.com` / `cliente123`

El inicio de sesión comprueba contraseñas con `password_verify()` y también puede convertir a hash una contraseña heredada guardada en texto plano. El esquema de demostración almacena hashes y la interfaz presenta las claves de muestra. No existe una pantalla de cambio de contraseña ni una configuración externa de secretos: [PENDIENTE DE CONFIRMACIÓN: procedimiento de provisión y rotación de credenciales para producción].

### Esquema, campos y relaciones

| Tabla | Definición y reglas principales |
|---|---|
| `estaciones` | `id_estacion` es INT autoincremental; `codigo_estacion` es VARCHAR(20), único y obligatorio; `nombre` es VARCHAR(100) obligatorio. Se insertan cuatro estaciones de ejemplo. |
| `baterias` | `id_bateria` es INT autoincremental; `codigo_bateria` VARCHAR(30), único y obligatorio; `codigo_bicicleta` VARCHAR(30); `codigo_qr` VARCHAR(50); `capacidad_wh` INT con valor inicial 720; `fecha_instalacion` DATE; `nivel_carga`, `soh` y `temperatura` DECIMAL(5,2), con valores iniciales 100, 98 y 25; `vida_util` VARCHAR(30); `estado` ENUM: `Operativa`, `En Carga`, `Cargada`, `Mantenimiento`, `Inactiva`. |
| `usuarios` | `id` INT autoincremental; `nombre` VARCHAR(100); `email` VARCHAR(120), único; `password` VARCHAR(255); `rol` ENUM `administrador` o `cliente`; `bateria_asignada_id` INT nullable; `creado_en` TIMESTAMP. |
| `historial_cargas` | `id_historial` INT autoincremental; códigos de batería/estación VARCHAR(30/20); SOC inicial/final DECIMAL(5,2); energía DECIMAL(8,2); duración INT; `estado_carga` ENUM `Completada`, `En Curso`, `Fallida` o `Interrumpida`; `fecha_carga` TIMESTAMP. |
| `registro_energia` | `id_registro` INT autoincremental; código de estación VARCHAR(20); consumo DECIMAL(10,2); tarifa DECIMAL(8,3); `total_costo` DECIMAL(12,2) generado como `cantidad_kwh * costo_kwh`; `tipo_operac` VARCHAR(50); `fecha_registro` TIMESTAMP. |
| `alertas` | `id_alerta` INT autoincremental; código de batería VARCHAR(30); tipo VARCHAR(100); `nivel_riesgo` ENUM `INFORMACION`, `ADVERTENCIA` o `CRITICA`; `mensaje` TEXT; `estado` ENUM `Activa` o `Resuelta`; `fecha_alerta` TIMESTAMP. |

Parte del controlador de consultas detecta columnas y contiene una rama de compatibilidad para un esquema alternativo (`baterias.id`, `codigo`, `bicicleta_id`, `soc` y una tabla `bicicletas`). Ese segundo esquema no está incluido en el repositorio; la instalación documentada y verificada aquí es la definida por `ems_base.sql`.

La única clave foránea declarada es `usuarios.bateria_asignada_id → baterias.id_bateria`, con `ON DELETE SET NULL` y `ON UPDATE CASCADE`. Las referencias de batería y estación en cargas, energía y alertas son códigos de texto; el SQL no define claves foráneas para ellas.

Las tablas usan InnoDB. Cada tabla declara una clave primaria autoincremental; además son únicos `estaciones.codigo_estacion`, `baterias.codigo_bateria` y `usuarios.email`. El esquema no declara índices secundarios explícitos.

![Modelo de datos: la relación sólida es la única clave foránea declarada](img/modelo_datos.png)

El esquema define estos procedimientos almacenados:

- `sp_reporte_consumo_estaciones(p_inicio, p_fin)`
- `sp_reporte_alertas_seguridad(p_nivel)`
- `sp_reporte_estado_flota()`
- `sp_reporte_sesiones_carga(p_estado)`

En la implementación actual, el reporte de estado de flota es el único que llama a un procedimiento almacenado (`sp_reporte_estado_flota`). Los reportes de consumo, alertas y sesiones construyen consultas SQL desde PHP; sus procedimientos equivalentes existen en el esquema, pero no son invocados por esos manejadores.

## 4. API y permisos

La API devuelve JSON en `api/api.php`. Las acciones se envían como `?action=...`. Para acciones administrativas, el servidor devuelve 401 sin sesión y 403 con un rol distinto de administrador, salvo las rutas de acceso cliente que aplican su comprobación específica.

| Acción | Método | Acceso | Resultado o limitación actual |
|---|---|---|---|
| `sesion_actual` | GET | Público | Estado de sesión, nombre y rol. |
| `login` | POST | Público | Recibe correo y contraseña; credenciales incorrectas devuelven 401. |
| `cerrar_sesion` | POST | Público | Limpia datos de sesión y expira la cookie. |
| `bateria_cliente` | GET | Cliente autenticado | Batería asociada, SOC, SOH, temperatura, estado y autonomía estimada. |
| `resumen` | GET | Administrador | Baterías con SOC ≤ 20, baterías con SOC > 20, SOC promedio y cantidad de estaciones (devuelta como `flota_activa`). |
| `datos_formulario_bateria` | GET | Administrador | Siguiente código y códigos de bicicleta asociados a baterías. |
| `datos_formulario_carga` | GET | Administrador | Listas de códigos de batería y estación para el formulario. |
| `listar_baterias` (alias `baterias` o acción vacía) | GET | Administrador | Inventario con campos disponibles, incluido SOH. |
| `guardar_bateria` | POST | Administrador | Persiste código, bicicleta, SOC, temperatura fija, estado y fecha. El endpoint no persiste QR ni SOH enviados por el formulario. |
| `listar_cargas` (alias `historial_cargas`, `cargas`) | GET | Administrador | Consulta el historial de sesiones. |
| `registrar_carga` | POST | Administrador | Inserta una sesión en `historial_cargas`; valida códigos existentes, SOC, energía, duración y estado permitido. |
| `registrar_energia` | POST | Administrador | Inserta un registro en `registro_energia` después de validar estación, consumo, tarifa y detalle. `total_costo` se calcula en la base. |
| `obtener_registro_energia` | GET | Administrador | Libro de registros. |
| `obtener_alertas` | GET | Administrador | Hasta 100 alertas recientes. |
| `reporte_consumo` | GET | Administrador | Opcionales `inicio` y `fin`, formato `YYYY-MM-DD`, fechas válidas y ordenadas. |
| `reporte_alertas` | GET | Administrador | Filtros opcionales `inicio`, `fin` y `nivel`: `INFORMACION`, `ADVERTENCIA` o `CRITICA`. |
| `reporte_estado_flota` | GET | Administrador | Agrupa baterías por estado. |
| `reporte_sesiones_carga` | GET | Administrador | Filtros opcionales `inicio`, `fin` y `estado`: `Completada`, `En Curso`, `Fallida` o `Interrumpida`. |

El reporte de consumo también admite `inicio` y `fin`. Las fechas deben ser reales y usar `YYYY-MM-DD`; si se envían ambas, la inicial no puede ser posterior a la final. La interfaz establece por defecto el rango del mes calendario anterior y proporciona campos de fecha y selector de reporte, pero no controles visuales para `nivel` o `estado`. No hay endpoints de administración de estaciones, edición o eliminación de registros, alta de usuarios ni resolución de alertas.

Las operaciones POST reciben JSON. Ejemplos de cuerpos para las dos altas adicionales:

```json
{
  "codigo_bateria": "BAT-006",
  "codigo_estacion": "EST-01",
  "porcentaje_inicial": 20,
  "porcentaje_final": 90,
  "energia_consumida": 0.58,
  "tiempo_carga": 45,
  "estado_carga": "Completada"
}
```

```json
{
  "id_estacion": 1,
  "consumo_kwh": 150.5,
  "tarifa_cop_kwh": 850,
  "periodo_auditoria": "Consumo Hora Pico"
}
```

La API responde JSON con `status` y datos o mensaje. Entre los códigos usados están 200 para consulta, 201 para altas, 400 para entrada inválida, 401 para falta de autenticación, 403 para rol no autorizado, 404 para acción desconocida, 405 para método no aceptado y 500 para errores inesperados.

El alta de energía responde 200 al guardar; las altas de batería y sesión de carga responden 201. El bloque general de errores de `api/api.php` incluye el texto de excepción en `detalle` para respuestas 500.

## 5. Seguridad y control de acceso

- `autenticacion.php` inicia sesión PHP y, al autenticar, llama a `session_regenerate_id(true)` antes de guardar el ID, nombre y rol.
- `api.php` valida el rol en servidor. La navegación y los elementos `.admin-only`/`data-role-required` también se filtran en la interfaz, pero esa ocultación no sustituye el control de servidor.
- El código no implementa token anti-CSRF ni limitación de intentos de inicio de sesión. Revise estos controles antes de exponer el sitio fuera de un entorno local.
- Las contraseñas se comprueban con `password_verify()`. Una contraseña heredada que coincida en texto plano se actualiza con `password_hash(..., PASSWORD_DEFAULT)` tras el primer acceso válido.
- Las consultas con parámetros externos usan sentencias preparadas PDO. `obtenerColumnasTabla()` aplica una lista permitida de nombres de tabla antes de construir consultas de inspección.
- La conexión y las credenciales residen directamente en `config/conexion.php`; no hay `.env` implementado.
- El sembrado incluye cuentas de demostración y la interfaz expone sus claves iniciales. Sustituya las claves y configure credenciales de base de datos antes de publicar el sistema.
- `public/js/ui.js` ejecuta `cerrarSesionAPI()` dentro de la rutina que consulta la sesión al cargar la página. Por ello, una recarga invalida la sesión existente antes de consultarla; el inicio de sesión funciona, pero la sesión no se conserva al actualizar el navegador.

## 6. Generación del PDF consolidado

El botón consulta en paralelo cinco acciones con la sesión actual: `reporte_consumo`, `reporte_sesiones_carga`, `reporte_estado_flota`, `reporte_alertas` y `listar_baterias`. Cada módulo obtiene sus propias metas (o la indicación de que no están configuradas), avances calculados, recomendaciones, gráfica temporal y tabla. La generación no cambia el reporte seleccionado ni el gráfico visible.

En consumo suma kWh, COP y cantidad de registros, y añade a cada estación su participación en el consumo total. Las sesiones calculan variación de SOC, duración media y distribución de estados. El módulo de inventario presenta SOH disponible. No se inventan presupuestos, umbrales de SOH ni causas de fallas que no estén en el esquema.

La exportación utiliza las bibliotecas locales jsPDF y AutoTable. Los datos se solicitan con las credenciales de sesión del mismo origen; si falla un módulo requerido, la operación informa el error y no debe interpretarse el PDF como una instantánea completa.

## 7. Datos conectados y datos ilustrativos

| Pantalla | Datos obtenidos del servidor | Contenido fijo o calculado localmente |
|---|---|---|
| Panel | Conteo de baterías, SOC promedio y cantidad de estaciones. | Energía de 24 horas, porcentajes decorativos de flota, alerta resumida, rotación y red renovable. |
| Baterías | Inventario, listado y respuestas del alta. | Los valores QR/SOH del alta no se persisten aunque aparezcan en el formulario. |
| Cargas | Historial y altas de sesiones conectadas a la API. | El ID visible `CRG-...` se formatea en JavaScript desde el ID numérico. |
| Energía | Libro de registros y altas; costo total calculado por SQL. | KPI de consumo/presupuesto/CO₂ son contenido de muestra. El simulador calcula una estimación en el navegador con parámetros fijos. |
| Alertas | Hasta 100 registros recientes. | Tarjetas de conteo y panel de protocolo son estáticos; no existe una operación para resolver una alerta. |
| Reportes | Consultas de reporte y gráficas a partir de sus respuestas. | Metas/recomendaciones se generan en el navegador; el sistema indica cuando no hay meta configurada. |

El simulador energético recalcula el ahorro en JavaScript con `consumo × porcentaje desplazado × (850 COP/kWh × 25 %)`. Por ejemplo, 1.000 kWh con 50 % desplazado producen una estimación de 106.250 COP. La cifra de emisiones (260 kg CO₂) queda fija en el HTML y no se recalcula; no es una medición.

## 8. Limitaciones y pendientes de confirmación

- [PENDIENTE DE CONFIRMACIÓN: versión mínima de PHP y matriz de versiones probadas para MySQL/MariaDB y Apache].
- [PENDIENTE DE CONFIRMACIÓN: guardar QR/SOH desde el alta de batería o ajustar el formulario].
- [PENDIENTE DE CONFIRMACIÓN: corregir la invalidación de sesión al cargar/recargar la interfaz].
- [PENDIENTE DE CONFIRMACIÓN: definir si los KPI fijos del panel, energía y alertas deben conectarse a datos reales y documentar las reglas de cálculo].
- [PENDIENTE DE CONFIRMACIÓN: política de copias de seguridad y recuperación en producción].
