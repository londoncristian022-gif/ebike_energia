---
name: manuales
description: Audita el código, los permisos y el esquema SQL de E-Bike Energy y mantiene los manuales en español en formatos Markdown y Word.
---

# Skill: manuales de E-Bike Energy

## Entregables

- `docs/manual_usuario_por_roles.md` y `docs/manual_usuario_por_roles.docx`.
- `docs/manual_instalacion_y_tecnico.md` y `docs/manual_instalacion_y_tecnico.docx`.

## Procedimiento obligatorio

1. **Auditoría cruzada:** inspeccionar `api/api.php`, `api/routes/`, `config/conexion.php`, todos los controladores, `public/index.html`, `public/js/`, `ems_base.sql` y `README.md`. Confirmar cada ruta, método HTTP, validación, rol, tabla, columna, índice, clave foránea y procedimiento almacenado en su definición real.
2. **Verificar el recorrido completo:** seguir cada acción desde el formulario o botón hasta JavaScript, ruta PHP y consulta SQL. Documentar las funciones desconectadas, las pantallas que no persisten cambios y los errores detectados como limitaciones; no presentarlas como operativas.
3. **Separar datos dinámicos de ilustrativos:** verificar si cada indicador, gráfico y cifra procede del servidor. Identificar valores estáticos y estimaciones calculadas en el navegador.
4. **Manual de usuario:** incluir propósito, acceso, roles reales, matriz de permisos, pasos por pantalla, interpretación de indicadores, reportes, formatos de descarga y solución de problemas. No añadir roles que no existan en `usuarios.rol`.
5. **Manual técnico:** incluir arquitectura y estructura actual de carpetas, requisitos comprobables, versiones de dependencias, importación del único esquema `ems_base.sql`, tablas/columnas clave, claves foráneas, endpoints, métodos, validaciones, seguridad y limitaciones. Incluir los diagramas disponibles y comprobar que representan el esquema real.
6. **Pendientes:** usar exactamente `[PENDIENTE DE CONFIRMACIÓN: descripción concreta]` solo cuando un dato o decisión no se pueda verificar. No convertir recomendaciones ni ejemplos en hechos.
7. **Consistencia:** actualizar ambos Markdown como fuente principal. Mantener títulos, nombres, cifras, roles y capacidades coherentes. Documentar el código actual y distinguir los defectos confirmados de las decisiones pendientes.
8. **Exportación Word:** comprobar que las imágenes enlazadas existen en `docs/img/` e incrustarlas con sintaxis Markdown `![Descripción](img/archivo.png)`. Si no hay archivos temporales `~$*.docx` en `docs/`, ejecutar:

   ```powershell
   python skills/manuales/scripts/md_to_docx.py docs/manual_usuario_por_roles.md docs/manual_usuario_por_roles.docx
   python skills/manuales/scripts/md_to_docx.py docs/manual_instalacion_y_tecnico.md docs/manual_instalacion_y_tecnico.docx
   ```

   Si un documento Word está abierto, no sobrescribir el archivo bloqueado. Generar los demás entregables que no estén bloqueados e informar qué archivo quedó pendiente. No cerrar Word automáticamente.
9. **Informe de cambios:** enumerar los documentos actualizados, los módulos y acciones documentados, los defectos confirmados y los pendientes. No ejecutar SQL ni modificar la funcionalidad de la aplicación durante una tarea de documentación.
