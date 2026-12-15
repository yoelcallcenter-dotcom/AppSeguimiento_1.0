/**
 * docsContent.js
 * ARCHIVO GENERADO AUTOMÁTICAMENTE por scripts/build-docs.js.
 * No editar a mano: se regenera en cada `npm start` / `npm run build`.
 * Las vistas de documentación importan estos contenidos desde src/docs,
 * por lo que siempre muestran los archivos correspondientes de src/docs/.
 */

export const DOC_README = `# AppSeguimiento

**Versión 1.11.6** — Sistema de gestión de casos ART (aseguradoras de riesgo de trabajo) para seguimiento de derivaciones, diseñado para operadores de call center. Aplicación **offline-first / PWA** con datos 100% locales.

## Stack tecnológico

- **React 18** (Create React App / react-scripts 5)
- **Zustand 5** — estado global
- **Dexie 4 / IndexedDB** — persistencia local (casos, notas, eventos, backups)
- **Tailwind CSS 3** + CSS variables (theming completo)
- **Recharts** — gráficos del dashboard
- **Tiptap** — editor de notas enriquecido
- **lucide-react** — íconos
- **Fuse.js** — búsqueda difusa
- **DOMPurify** — sanitización de HTML
- **Vitest** + jsdom + fake-indexeddb — testing

## Características principales

### 1.11.6 — Asistente de llamadas: rediseño del editor y constructor visual

- **Editor en 7 pestañas en UNA sola fila**: General → Etapas y preguntas → Opciones → Módulos → Campos → Planilla de registros → Estados, con *scroll* horizontal si falta ancho (sin reducir textos ni ocultar secciones). "Respuestas sugeridas" pasa a **Opciones**, "Vista previa/validación" queda como **botón de la cabecera** y "Constructor visual" sale de la fila. Ninguna función se pierde.
- **Constructor visual a pantalla completa**: el botón **Constructor** abre un espacio dedicado (herramientas / lienzo / panel de propiedades); volver al editor no pierde cambios porque todo se edita sobre el mismo modelo con guardado automático.
- **Diagrama horizontal y auto-organización reescrita**: inicio a la izquierda, etapas con sus preguntas en columnas, ramas en paralelo y finales a la derecha; la organización automática se reescribió para no dejar nodos encimados ni flechas cruzadas y **no toca las conexiones funcionales**. Las flechas se enrutan por canales propias con la etiqueta en el segmento más largo.
- **Navegación del diagrama**: barra con zoom visible (\`−\` / \`%\` / \`+\`), botón **Ajustar** para encuadrar todo, **centrar el nodo** desde su panel de propiedades y rueda con zoom al puntero; el piso de zoom baja a 12%.
- **Nodos con información resumida**: tooltip con tipo, nombre, resumen, conexiones y validación, y tinte propio en las etapas para leer la jerarquía. Se mantienen crear, seleccionar, editar, conectar, desconectar, duplicar, eliminar y propiedades.
- **Respuestas sugeridas dentro de Opciones**: badge y aviso cuando el guion repite el mismo texto, objeciones insertables como llaves y **"Copiar respuesta de otra opción"** para reutilizar lo ya escrito. Sin IA: comparación literal de texto.
- **Persistencia sin rupturas**: la estructura del guion no cambia (no hay migración), las posiciones guardadas se conservan, los speeches previos abren igual y **no se modifican registros históricos**.
- **Icono nuevo en toda la app**: \`favicon.ico\` con el ícono de personas + check, \`favicon.svg\` regenerado desde él (PNG embebido) y todo el set PWA (\`icon-192/512\`, *maskable*, *apple-touch* y *splash*) regenerado con \`scripts/generate-icons.js\` sobre el fondo \`#0F1520\`.
- **Fix del \`RUNTIME_ERROR\` en \`saveVersion\`** (\`note_versions.where(...).equals(...).orderBy is not a function\`): el podado del historial de notas usaba \`orderBy\` sobre una Collection de Dexie (API sólo válida en Table), así que cada guardado reportaba el error y **el historial nunca se recortaba** (crecimiento indefinido más allá del tope de 50 versiones por nota).
- **Solución**: podado con \`sortBy('createdAt')\` (orden ASC) borrando sólo el excedente y conservando las 50 versiones más recientes. Sin pérdida de datos: el guardado de la versión ocurría antes del fallo.
- **Tests de regresión**: podado real a 50 por fecha, límite exacto, escritura incremental y aislamiento por nota (\`notesStore.versions.test.js\`), más los tests del rediseño (layout horizontal, geometría de flechas, pestañas, vista previa y respuestas sugeridas).

### 1.11.5 — El Asistente de llamadas crea el caso y su evento de calendario

- **Pestaña Asistente**: la biblioteca de speechs interactivos y el Modo llamada pasan a una pestaña principal propia y dejan de estar duplicados en Útiles → Speechs, que sigue sólo con los speechs clásicos.
- **Ficha del caso desde la llamada**: nombre en mayúsculas, teléfono sólo dígitos, localidad \`CIUDAD, PROVINCIA\`, ART opcional sin número de lista, ocupación obligatoria sólo si es Enfermedad Profesional, ingreso \`DD/MM/AA - descripción\` con fecha y descripción editables por separado, lesión \`lesión, zona, tratamiento;\` por partes y HORA \`DD/MM (HH:MM a HH:MM) - OPERADOR\` con duración de 15/30 o personalizada. Observaciones, tags (minúsculas) y comentarios opcionales; se incluye el estado final del speech.
- **Estudios sugeridos sin autoasignar**: al completar la localidad se muestran todas las coincidencias del directorio con sus datos; sin coincidencia aparece el aviso exacto de posible falta de cobertura. Si la localidad cambia, el estudio incompatible se conserva visible y exige confirmación para mantenerlo.
- **Vista previa editable y confirmación explícita**: todos los campos se pueden corregir, se marcan completos/pendientes/inválidos/revisión, no se crea nada si faltan obligatorios y los opcionales no se exigen.
- **Caso + evento vinculado**: la creación revalida la ficha, usa el módulo de casos y el motor de citas existentes, y es idempotente ante doble clic o reintento (token + clave natural). Si falla el guardado la ficha se conserva; si falla el evento se puede reintentar sin duplicar el caso.
- **Ficha del gestor e historial**: ficha copiable con \`ART (nro)\` cuando existe en el directorio (el caso guarda sólo el nombre) y creación distinguida como \`asistente-llamadas\`. Sin confirmación no se registra nada. No se alteran casos existentes, creación manual, historial, calendario, backups ni import/export.

### 1.11.4 — Correcciones generales de calendario, notas y navegación

- **Calendario**: los eventos vinculados muestran un outline con el color del estado **real** del caso (se actualiza al cambiar el estado) y suman una acción para abrir el modal del caso vinculado sin perder la edición del evento. Los eventos sin caso no cambian.
- **Notas**: vista reorganizada en paneles con mejor jerarquía y responsive, manteniendo todas las funciones y el espacio de escritura. Se conservan los saltos de línea en notas históricas, plantillas, texto pegado, guardado y recuperación (texto plano → párrafos/\`<br>\`, HTML existente intacto).
- **Modal del caso**: pestañas en orden Reportes → Comentarios → Herramientas → Historial, con contenidos y acciones intactos.
- **Útiles / Directorios**: orden Estudios Jurídicos → Lesiones → Aseguradoras → Tránsito → ProLegal, solo a nivel de presentación.
- **Alcance acotado**: no se modifican el asistente interactivo, su constructor visual, la estructura de los casos ni los datos históricos.

### 1.11.3b — Hotfix de búsqueda en ProLegal

- **URL vigente**: el click en el nombre del caso abre \`https://prolegal.com.ar/buscar?q=<nombre>\` (antes \`/search\`), con \`encodeURIComponent\` para tildes, Ñ, espacios múltiples y caracteres especiales.
- **Datos intactos**: no se modifica el nombre almacenado del caso ni se tocan el directorio y otras búsquedas.

### 1.11.3 — Plantillas de registro vinculadas a los speeches

- **Plantilla por speech**: campos con nombre visible, id estable, descripción, tipo (10 tipos: texto, número, fecha, hora, selección, casilla, sí/no y observaciones), obligatoriedad, valor predeterminado, opciones y orden. Se suman a los campos por etapa de 1.11.0 sin duplicar datos.
- **Condiciones de visibilidad genéricas** (campo + operador + valor) y **vinculación explícita desde el constructor visual**: una respuesta completa campos por id, sin depender de nombres escritos.
- **Panel Registro en el Modo llamada**: completitud, obligatorios pendientes, datos automáticos vs. manuales, recálculo al cambiar respuestas y aviso de datos manuales que dejaron de corresponder (nunca se borran solos).
- **Cierre en dos pasos**: resumen editable, confirmación explícita y guardado parcial opcional. El registro se asocia a un **caso existente** (elegido por el operador) y queda en su historial con speech id, versión, fecha/hora, resultado y datos; sin caso no se escribe en el módulo y nunca se crean casos automáticamente.
- **Compatibilidad**: JSON v2 con plantilla, duplicado con ids nuevos y backups que conservan los registros; el ejemplo ART migra sus campos conservando asociaciones y agrega condiciones/mapeos al caso.

### 1.11.2 — Modo llamada para ejecutar speeches

- **Pantalla enfocada en la llamada**: desde la biblioteca, "Modo llamada" abre la etapa, el speech en tamaño de lectura, la pregunta, la respuesta sugerida y el registro, con breadcrumb de las etapas realmente visitadas (sin porcentajes engañosos).
- **Un toque elige y "Continuar" confirma**: se puede leer la respuesta y el destino antes de hablar; los datos obligatorios bloquean el avance con un aviso claro.
- **Apoyo en la misma pantalla**: instrucciones (descripción, objetivo de etapa, reglas y módulos), objeciones (buscar, copiar y marcar consultadas) y resumen editable, sin perder el punto del recorrido.
- **Finalización revisada y salida segura**: estado final confirmado con revisión previa; al salir se elige entre finalizar, cancelar sin guardar o conservar la llamada como pendiente (badge "Llamada pendiente" y "Retomar" en la biblioteca).
- **Llamadas pendientes locales por guion**: se validan contra el guion actual (aviso si cambió de versión y descarte seguro si la etapa ya no existe), no viajan en backups y se limpian con "borrar todo". Mismo motor que la **Vista rápida**, sin IA ni dependencias nuevas.

### 1.11.1 — Constructor visual de flujos interactivos

- **Nueva sección "Constructor visual"** en el Asistente (Interactivo) de Llamadas: el guion se ve como un diagrama sobre el mismo modelo v2, con nodos de inicio, etapa, pregunta/decisión, finalización y fin. Las respuestas son puertos de salida con badges de respuesta sugerida, acción y finalización.
- **Edición en el lienzo**: crear, seleccionar, duplicar, mover y eliminar (con confirmación) etapas, preguntas y respuestas; conectar un puerto con una etapa, finalización o el Fin del guion y desconectar para volver al avance automático. Las conexiones respetan las mismas reglas que el runner.
- **Pan, zoom, arrastre y auto-organizar** con posiciones guardadas en un \`layout\` opcional (el formato de archivo sigue siendo v2), más **deshacer/rehacer** local a la sesión del constructor.
- **Validación navegable y vista previa**: cada error o advertencia lleva a su nodo; los errores bloquean la ejecución pero no el borrador. La vista previa reutiliza el runner sobre el borrador vivo, sin persistir nada y permitiendo recorrer guiones incompletos.
- **Editor tradicional intacto**: el árbol, la importación/exportación, la duplicación y los guiones existentes siguen funcionando igual.

### 1.11.0 — Asistente (Interactivo) de Llamadas: etapas, registro y guion ART

- **Rediseño del módulo** (antes "Speechs Interactivos"): guiones por etapas, preguntas y opciones ramificadas, con respuesta sugerida, acción del operador, datos a registrar, módulos transversales, estados finales y reglas operativas editables.
- **Registro de la llamada** con 8 tipos de campo (texto corto/largo, selección única/múltiple, sí/no, fecha, hora y observaciones), conservado al navegar y resumido en un panel editable al cierre.
- **Editor en 8 secciones** (General, Etapas y preguntas, Opciones, Respuestas sugeridas, Módulos, Campos, Estados y Vista previa/validación) con árbol de flujo, checklist de errores/advertencias y borradores siempre guardables.
- **Ejecución asistida** con progreso "ETAPA n / total", copiado del speech, navegación Atrás/Ir a etapa/Marcar completada/Reiniciar y paneles de Objeciones y Resumen sin salir de la llamada.
- **Importación/exportación JSON v2** con vista previa, estrategias por conflicto (agregar, copia, reemplazar, omitir), migración de formatos anteriores y fusión de objeciones por ID.
- **Guion ART de ejemplo** (8 etapas, 9 estados, 12 objeciones) disponible solo con la lista vacía mediante "Crear guion de ejemplo ART", sin duplicarse.

### 1.10.11 — Transformador de texto y modal del caso por pestañas

- **Transformador de texto en Notas y Reportes** (estilo mayusculasminusculas.ar): 6 modos — MAYÚSCULAS, minúsculas, Tipo oración, Tipo Título, aLtErNaR y Quitar espacios de más — en los campos largos (contenido de nota, texto del reporte en Reporte rápido y en su edición, y edición de reporte en el modal del caso y en Editar caso), más el menú del editor de notas que transforma todo el documento sin perder formato. Botones grandes tipo botón (icono + etiqueta) con confirmación visual al aplicar cada modo, y el guardado ya no reescribe el formato elegido.
- **Modal del caso con 4 pestañas**: Herramientas / Comentarios / Historial / Reportes como segmented control (icono + etiqueta + conteo, una visible a la vez, default Herramientas); Herramientas absorbe las Notas y Eventos vinculados al caso, y el modal mantiene su tamaño al cambiar de pestañas (altura estable: solo crece cuando la pestaña activa tiene más contenido).
- **Historial de reportes en tarjetas grandes** (tanto en Reporte rápido como en el modal del caso): origen y fecha arriba, texto en su propia línea más grande y con interlineado, rail de color por origen y botones de editar/borrar con área táctil mayor.
- **La ficha se limpia**: sin alta de reportes en el modal (se crean solo desde Reporte rápido; edición y borrado se conservan), sin objeciones, sin pills "+N" de casos con misma ART/estudio e iconos en los 13 labels de la información del caso.

### 1.10.9 — Reparación completa de las 3 bases y diagnóstico honesto post-reparación

- **La reparación ahora borra las TRES bases locales**: \`AppData\`, \`CasesDB\` y también \`AppDiagnostics\` (el log de errores) — antes, un archivo de log dañado volvía a apretar la alarma de pérdida con cada error, sin forma de curarlo desde la app.
- **Diagnóstico cuando la reparación no basta**: si el drop se completa y las lecturas siguen fallando (borrado bloqueado por otra pestaña o la PWA, u otro origen), el banner lo dice explícitamente con los pasos a seguir (cerrar todas las ventanas del sitio, "Clear site data" en el origen correcto desde F12 → Application → Storage) en vez de repetir el mismo error sin contexto.
- **Reparar junto al "Historial ilegible"**: el botón "Reparar base de datos" (doble confirmación) aparece en Configuración → Datos, debajo del propio mensaje de historial ilegible — no hay que buscarlo en el banner o en Diagnóstico.
- **La config de Liquidaciones se muda a la tab Productividad**: "Configuración → Productividad → Liquidaciones" (antes en la tab General), junto a las funciones personales con las que se usa; el texto de ayuda en línea del módulo apunta a la nueva ruta.

### 1.10.8 — Export resistente, reparación profunda y snapshot local ante bases dañadas

- **Backups que resisten la pérdida de datos**: con una tabla o registro dañado por Chromium, el export ya no falla entero — lee lo legible (por índice de claves, con bisección numérica como último recurso), marca lo perdido en \`backup.salvage\` y la descarga "lo disponible" funciona; al restaurar, las tablas marcadas conservan los datos locales y se avisa qué faltó.
- **Reparación de la base dañada desde la app**: "Reparar base de datos" (banner de pérdida y Configuración → Sistema → Diagnóstico, con doble confirmación) borra y recrea AppData y CasesDB con \`indexedDB.deleteDatabase()\` — la única vía de curar "Data lost due to missing file" desde dentro de la aplicación — y la huella de conteos intacta dispara después la alarma "notas: X → 0" con restauración a un clic.
- **Snapshot de emergencia en \`localStorage\`**: cada backup automático deja copia JSON en un origen independiente de IndexedDB (hasta ~4,5 MB), se puede restaurar desde el banner o Configuración → Datos aunque la base esté muerta, y "Borrar todos los datos" lo elimina junto con el resto.
- **"Borrar todos los datos" sin abortos**: los clears se ejecutan tabla por tabla (una tabla dañada ya no deja el resto sin vaciar, con aviso "parcial" cuando corresponde) y se agregan las tablas de liquidaciones que faltaban.
- **Corrección**: el "Restaurar desde archivo" del banner de pérdida fallaba siempre en producción (se validaba el wrapper de parse en vez del backup); ahora importa el backup real, con \`omitirChecksum\` cuando el archivo marcó mismatch.

### 1.10.7 — Diagnóstico honesto de backups ante pérdida de almacenamiento

- **El Diagnóstico deja de mentir sobre los backups**: con la base dañada, el historial ilegible se informa como "Historial de backups ilegible" (con la salida: recargar o restaurar desde archivo) en vez de "Todavía no existe ningún backup en el historial"; el error de la verificación completa explica la consecuencia y los pasos a seguir.
- **Historial que no queda vacío tras una recreación de la DB**: el backup automático se ejecuta de inmediato cuando el historial está vacío, aunque \`backup-last-run\` (que vive en \`localStorage\` y sobrevive al desastre) diga que "acaba de correr" — antes podía pasar un día entero sin respaldo.
- **Aviso honesto sin huella previa**: si la pérdida se detecta en una sesión sin huella de conteos con qué comparar (p. ej. primer arranque ya con la base rota), la app informa que los datos no se pueden verificar en lugar de celebrar una recuperación incierta.

### 1.10.6 — Detección y recuperación de pérdida del almacenamiento local

- **Banner de emergencia de pérdida de datos**: si el navegador pierde los archivos de IndexedDB ("Data lost due to missing file"), la app ahora lo detecta en un único punto (el servicio de errores), avisa con un banner fijo en todas las vistas —antes mostraba listas vacías sin ningún aviso— y ofrece recargar, restaurar desde un archivo de backup o descargar lo disponible.
- **Detección de recreación vacía**: una huella de conteos en \`localStorage\` compara cada arranque con la última sesión; si la base volvió con menos datos ("notas: 42 → 0"), sale la alarma de pérdida silenciosa con restauración a un clic. Sin falsos positivos: borrados legítimos, restores y el vaciado deliberado re-sincronizan la huella.
- **Diagnóstico con causa raíz**: los reportes heredados \`reportError({type, message, context})\` ahora guardan la causa real (\`metadata.cause\` + stack de respaldo), por lo que los logs de producción dejan de llegar vacíos.

### 1.10.5 — Configuración centralizada de Liquidaciones

- **Configuración → Productividad → Liquidaciones** (sub-sección con tabs General, Tarifas, Reglas de liquidación, Premios e Historial): mínimo de firmas editable, tarifas por categoría con alta/edición/desactivación (nunca eliminación), interruptor del segundo concepto, premios por top (fondo, puestos y distribución fija o porcentual con validación estricta del fondo) e historial de auditoría con restauración confirmada. *La ubicación cambió en 1.10.9: antes estaba en la tab General.*
- **Mi Espacio consume la misma fuente de verdad**: las liquidaciones en preparación se recalculan con la configuración vigente (las cerradas conservan su instantánea histórica); los puestos del top se asignan a mano con anti-duplicado y los importes de premio se calculan con la distribución vigente, con el saldo sin asignar a la vista.
- **Persistencia AppData v12 (aditiva)**: tabla de auditoría de la configuración, incluida en backup/export/import; compatibilidad total con configs y backups anteriores (defaults mergeados, sin migración destructiva).

### 1.10.4 — Módulo de Liquidaciones en Mi Espacio

- **Liquidación por firmas en Mi Espacio**: nueva sub-sección con período y fecha de cierre, resumen económico, tabla por estudio y detalle por concepto. El mínimo de 14 firmas netas es un requisito de habilitación (si se alcanza, pagan todas las netas); tarifas iniciales centralizadas y provisionales, bajas automáticas/manuales con validación anti-duplicado, y cierre con instantánea histórica que no se recalcula.
- **Premios por top manuales**: toggle "Está en el top" por período —declaración manual, sin ranking automático— con fondo y puestos como valores provisionales.
- **Persistencia nueva (AppData v11, aditiva)**: \`liquidaciones\` y \`liquidacion_top\`, ambas incluidas en backup/export/import sin romper backups anteriores.

### 1.10.3 — Modales de evento rediseñados y cita con horario real
- **La cita de un caso nuevo nace con su horario real** (no a las 09:00): el parser de CITA ahora entiende el formato del paste del sistema cliente ("19/10 (12:30 a 13:00) - Yoel Libay") y la regla automática usa la fecha y el rango de la cita; además no duplica el evento cuando \`syncCitaEvent\` ya lo creó.
- **Modales de evento rediseñados**: el form del calendario queda en secciones (Cuándo / Detalles / Clasificación / Vinculaciones) con preview en vivo del evento en el header, estado en chips de color y hora fin auto-calculada al mover el inicio.
- **"Vincular casos" sin repetición**: el nombre del caso aparece una sola vez; los chips del buscador ganaron "abrir caso" y "quitar", y el dropdown abre vacío y se navega con ↑/↓.
- El form de evento desde el caso (\`InlineEventForm\`) y la tarjeta de reprogramación del Reporte Rápido comparten el mismo lenguaje visual.
- **Calendario bien distribuido**: la vista mide su espacio en runtime y ocupa exactamente lo disponible (sin barra de página), con filas y columnas iguales, celdas fantasma visibles y toolbar/leyenda siempre en pantalla.
- **Una sola barra de scroll en todas partes**: los modales de caso y de reporte quedan con header y footer fijos y un único scroll en el cuerpo (igual que el EventModal); las listas internas de vistas y widgets se extienden en lugar de cortarse con su propia barra.

### 1.10.1 — Integridad, accesibilidad y estados personalizados
- **Estados de caso personalizados de verdad**: crear, renombrar y eliminar estados migra casos, colores, filtros, métricas y PDF (antes el catálogo fijo ignoraba los cambios).
- **Borrado seguro con deshacer**: "Borrar todos los datos" limpia de verdad; eliminar casos arrastra historial y referencias, y el deshacer restaura la línea de tiempo.
- **Calendario**: filtros compactos ocultos por defecto con chip "Filtros (N)" que cuenta los filtros activos.
- **Consistencia visual**: form de plantillas crear/editar unificado (mismos chips de tipo), toolbar del Bloc de Notas con botones accesibles, botones con estado de carga y export CSV en dos filas.
- Accesibilidad (Escape apilado, contraste AA, targets táctiles) y métricas alineadas (tasa de cierre y fechas consistentes).

### 1.10.0 — Reglas automáticas, navegador y metas
- **Reglas automáticas** cableadas al guardado de casos, con editor de reglas propias en lenguaje llano y alertas que no se repiten (dedup 10 min).
- **Notificaciones del navegador** (opcional, solo prioridad alta y con la pestaña oculta).
- **Meta de firmas** en Resumen e **historial de metas (30 días hábiles)** en Rendimiento.
- Marcador del día de hoy en el filtro de Día y auditoría de color que reparó el patrón \`var(--token)NN\` en toda la app.

### 1.9.x — Speechs Interactivos y refinamiento
- **Speechs Interactivos**: recorridos por pasos con editor de árbol, duplicación, ejecución paso a paso y exportación/importación en JSON versionado.
- Sistema global de pills/tabs con alineación configurable y filtro rápido de casos en el header.
- Categorías y variables configurables en Conversación Sugerida, objeciones vía llaves en Speechs, fechas en hora local y backups sin anidamiento.

### 1.8.4 — Configuración y Personalización
- **Configuración rediseñada**: 17 secciones con navegación unificada por pills, encabezados con ícono y descripción, sugerencias homogéneas y tarjetas consistentes.
- **Vistas y Mi Espacio**: reordenables con íconos por bloque desde Apariencia → Vistas; el Dashboard usa un registro único compartido y el editor normaliza órdenes antiguas automáticamente ("Próxima actividad" y "Próximos eventos" ahora son bloques separados).
- **Español / English**: se eliminó la opción "Português"; una configuración previa en \`pt\` se migra automáticamente a Español al abrir Configuración.

### 1.8.3 — Estadísticas y Cálculos
- **Días hábiles efectivos (FH = TM − FS − In − Fe − Va)**: todos los promedios, ritmos, tendencias, comparativas y metas descuentan de forma consistente fines de semana (según \`workingDays\` del perfil), inasistencias, feriados y vacaciones; los solapes se cuentan una sola vez.
- **Disponibilidad corregida**: \`getAvailabilitySummary\` solo cuenta días laborables efectivos; metas semanales respetan el último día hábil real y el ritmo del día promedia sobre 30 días hábiles efectivos.
- **Analítica efectiva**: promedios diarios, tendencias por día/semana, proyecciones y series del dashboard/exporte omiten días no laborables por disponibilidad.

### 1.8.2 — Exportaciones y Documentación
- **CSV analítico**: toggle "Detalle por caso / Analítico (resumen)" en el exportador, con KPIs, productividad, conversión, estados, estudios, aseguradoras, localidades, tendencias, comparativas y períodos en un solo archivo para el rango seleccionado.
- **PDF de Mi Espacio completo**: ahora exporta disponibilidad, progreso de metas, ritmo del día, estadísticas de efectividad por día efectivo y próximos eventos además de perfil, jornada, métricas y resumen del período.
- **Ejemplos de casos reales**: 4 casos de ejemplo con ART + horario de cita, operador asignado y cita dinámica con fecha de hoy.
- **Pegado de ficha con HORARIO**: el pegado completo adiciona el campo \`HORARIO:\` a las observaciones (mantiene el resto de campos).

### 1.8.1 — Consistencia Visual y Experiencia de Uso
- Filtros unificados con primitivas reutilizables (\`FilterBar\`, \`FilterGroup\`, \`FilterLabel\`, \`FilterChip\`, \`FilterCounter\`).
- \`PipelineBar\` con multi-selección de estados (quickFilter con arrays, botón Limpiar y contadores).
- Cuadros de búsqueda estandarizados (\`SearchInput\` con botón X) en toda la app y búsqueda global (Ctrl+K) agrandada con contador de resultados.
- Reportes con orden fijo (MonthDayFilter → PipelineBar → Reportes Guardados → Lista → Paginación).
- Modal de caso: footer en una fila y reportes editables inline con plantillas; Editar/Reporte se apilan sobre VerCaso (\`useModalStack\`, \`inert\`, \`z-submodal\`).
- Mi Disponibilidad rediseñada con strip mensual y colores por variables CSS.

### Mi Espacio (centro de trabajo)
- Abre siempre en Mi Espacio, en el centro de trabajo "Hoy": una sola página con los bloques del día (bienvenida, jornada, próximos eventos, pendientes, productividad, metas, acciones rápidas, accesos) en el orden que prefieras.
- Perfil del operador: nombre, rol, empresa, localidad, contacto y jornada habitual.
- Resumen de la jornada, disponibilidad (vacaciones, feriados, inasistencias) y metas personales diarias/semanales/mensuales con ritmo necesario.
- Accesos y credenciales personales (solo locales, nunca se exportan).
- El orden de los bloques del "Hoy" se reordena en Configuración → Apariencia → Vistas.

### Gestión de Casos
- **Kanban**: arrastrar casos entre estados (Cita virtual, No responde, Firmo, etc.).
- **Tabla**: ordenar, filtrar y seleccionar casos con columnas personalizables.
- **Reportes**: historial completo de reportes por caso.
- **Calendario**: eventos vinculados a casos, reprogramación y citas.
- **Bloc de Notas**: notas enriquecidas (Tiptap) con vínculo a casos.
- **Búsqueda global** (\`GlobalSearch\`): búsqueda en tiempo real por nombre, teléfono, localidad, \`#etiquetas\`, \`@comentarios\`, reportes e historial de casos, con navegación contextual (Ctrl+K).
- **Pegado inteligente**: al pegar una ficha completa se detecta automáticamente el tipo de ingreso con palabras clave configurables (Configuración → Tipos de Ingreso).

### Estadísticas y Analítica
- Dashboard multi-pestaña (Analítica, Resumen, Rendimiento, Geografía, Estudios, Estados).
- KPIs, insights automáticos, distribución por estado/categoría, tendencia 30 días, barras apiladas, tipos de ingreso y evolución.
- Logro de objetivos, funnel de conversión, mapa por localidad, próximos eventos.
- Pestañas, widgets y métricas configurables.

### Útiles
- **Speechs**: guiones predefinidos con copia al portapapeles y edición directa, más el **Asistente (Interactivo) de Llamadas** — recorridos por etapas, preguntas y opciones ramificadas con respuestas sugeridas, plantillas de registro con condiciones y mapeo al caso, editor con árbol de flujo, duplicación, ejecución paso a paso, **Modo llamada** con llamadas pendientes retomables y exportación/importación en JSON versionado (Copia, Reemplazar u Omitir).
- **Objeciones**, **Conversaciones Sugeridas** (con variables \`{OPERADOR}\`), **Aseguradoras** (ART y Tránsito), **Lesiones**, **Pasos a Seguir**, **Tips**, **Links útiles**.
- **Estudios Jurídicos**: mapeo por localidad con filtros y condicionales agrupados por estudio.

### Ayuda y Tours
- Tour interactivo completo que recorre todas las funcionalidades.
- Acerca de Vistas, FAQ, Glosario, Guía de Usuario y guía imprimible (PDF/TXT).

### Personalización
- Temas: Oscuro, Claro o Personalizado.
- Tamaño de fuente: Pequeño, Mediano o Grande.
- Alineación de pestañas: Izquierda, Centro o Derecha para toda la navegación por pills.
- Colores base (Primario, Secundario, Terciario) que generan toda la paleta, y colores por estado de caso.

### Almacenamiento y Backup
- Todo se guarda localmente en el navegador (IndexedDB vía Dexie).
- Backup completo: exportar/importar datos (casos, notas, eventos, configuración) en JSON, con auto-backups y migración de esquema.
- Funciona completamente sin conexión.

## Sistema de Notificaciones

### Arquitectura

\`\`\`
src/core/events/
└── eventBus.js             # Pub-sub centralizado (emit/on/off)

src/core/notifications/
├── notificationStore.js    # Zustand store global de notificaciones
├── notificationManager.js  # Orquestador: recibe eventos, decide qué notificar
├── ruleEngine.js           # Motor: dedup, agrupación, prioridad
├── actionFeedback.js       # Catálogo de acciones de feedback (copiar, crear, guardar…)
└── soundSystem.js          # Motor de sonido (Web Audio API)

src/components/notifications/
├── ToastContainer.jsx      # Toasts efímeros (auto-dismiss)
├── NotificationBell.jsx    # Campana con badge + dropdown
├── NotificationCenter.jsx  # Panel lateral con historial completo + filtros
└── PersistentAlert.jsx     # Alertas persistentes (warning/error)
\`\`\`

### Flujo de Datos

1. **Evento de app** → \`eventBus.emit(AppEvents.XXX, data)\`
2. **NotificationManager** recibe el evento, lo normaliza y evalúa con RuleEngine.
3. **RuleEngine** decide: ¿es duplicado? ¿se agrupa? ¿modo no molestar?
4. **NotificationStore** guarda la notificación (estado + localStorage).
5. **SoundSystem** reproduce sonido si está habilitado.
6. **ToastContainer** renderiza toast si notificaciones in-app están activas.
7. **NotificationBell** actualiza el badge de no leídas.
8. **NotificationCenter** muestra el historial persistente.

Prioridades: **BAJA** (Centro, sin toast, sin sonido) · **MEDIA** (Centro + toast, sin sonido) · **ALTA/GRAVE** (Centro + toast + sonido). Deduplicación por \`eventKey\`.

### Uso desde componentes

\`\`\`jsx
import { useNotify } from '../../hooks/useNotify';

function MiComponente() {
  const { notify, success, error, warning, info } = useNotify();

  const handleClick = () => {
    success('Operación exitosa', 'Los datos se guardaron correctamente');
  };
}
\`\`\`

### Uso desde cualquier lugar (sin hook)

\`\`\`js
import { notificationManager } from '../../core/notifications/notificationManager';

notificationManager.notify({
  type: 'error',
  title: 'Error de sincronización',
  message: 'No se pudieron guardar los datos',
  priority: 'high',
});
\`\`\`

### Configuración y persistencia

- Se gestiona en **Configuración → Notificaciones**: canales (In-App, Sonido), tipos, frecuencia de agrupación y modo No molestar.
- Las notificaciones se almacenan en localStorage bajo \`app_notification_center\` (límite 200) y sobreviven a recargas.

## Sistema de Temas

Centralizado en \`src/core/theme/\` con arquitectura de tokens:

\`\`\`
src/core/theme/
├── themeTokens.js       # Tokens de color (dark/light) + mapeo a CSS vars
├── themeManager.js      # Singleton que aplica temas y persiste en localStorage
└── colorUtils.js        # Utilidades de color (mezcla, generación de paletas)
\`\`\`

\`themeManager.init()\` carga el tema guardado y aplica cada valor como CSS variable en \`<html>\`. Para tema personalizado, los colores base pasan por \`generatePalette()\` para generar la paleta completa.

**Variables clave**: \`--color-bg\`, \`--color-surface\`, \`--color-surface2\`, \`--color-text\`, \`--color-text-muted\`, \`--color-accent\`, \`--color-border\`, \`--color-primary\`, \`--color-secondary\`, \`--color-success\`, \`--color-warning\`, \`--color-danger\`, \`--color-estado-*\` (por estado de caso).

**Sistema de botones** (\`src/components/common/Btn.jsx\`): \`Btn\` con variantes \`solid\`, \`outline\`, \`ghost\`, y atajos \`PrimaryButton\`, \`SecondaryButton\`, \`OutlineButton\`. Tamaños \`sm\`/\`md\`/\`lg\`; estados hover (lift + opacity), active (press), disabled y focus-visible (ring).

## Estructura de la UI

\`\`\`
src/
├── components/
│   ├── common/           # Btn, Modal, ConfirmDialog, EmptyState, Spinner, Skeleton,
│   │                     # EditableForm, OverlayPanel, ShortcutsHelp, Paginacion,
│   │                     # DayFilter, MonthDayFilterBar, etc.
│   ├── notifications/    # NotificationBell, NotificationCenter, PersistentAlert, ToastContainer
│   ├── kanban/ tabla/ reportes/ estadisticas/ modales/ notes/ calendar/
│   ├── configuracion/ utiles/ ayuda/ diagnostico/ entities/
├── core/
│   ├── theme/            # themeTokens, themeManager, colorUtils
│   ├── store/            # useAppStore (Zustand global)
│   ├── db/               # appDB, casesDB, indexedDB, versioning, dbLifecycle
│   ├── notifications/    # notificationStore/Manager/RuleEngine, actionFeedback, soundSystem
│   ├── events/           # eventBus pub-sub
│   ├── sync/             # sincronización entre pestañas (BroadcastChannel)
│   ├── alerts/ rules/ integrity/ entities/ cases/ status/ i18n/ error/ monitoring/ storage/
├── context/              # ThemeContext, FiltersContext, UXContext, etc.
├── hooks/                # useModal, useDialogA11y, useViewTransition, useDebounce,
│                         # useKeyboardShortcuts, useNotify, etc.
├── features/             # dashboard, operator ("Mi Espacio"), calendar, notes, search, export
├── services/             # backupService, autoBackup, EstudioService, StorageService
├── utils/                # backups/, csvUtils, csvParse, exportPDF, searchEngine, etc.
├── styles/globals.css    # CSS global con variables, temas, utilidades y animaciones
└── test/                 # Suite de tests (Vitest + jsdom + fake-indexeddb)
\`\`\`

## Comandos

| Comando | Qué hace |
|---|---|
| \`npm install\` | Instala dependencias |
| \`npm start\` | Dev server (regenera docs) |
| \`npm run build\` | Build de producción a \`build/\` |
| \`npm run test:run\` | Suite completa con Vitest (una pasada) |
| \`npm run test\` | Vitest en modo watch |
| \`npx vitest run <archivo>\` | Un solo archivo de test |

## Atajos de Teclado

| Atajo | Acción |
|-------|--------|
| \`Ctrl + N\` | Nuevo caso |
| \`Ctrl + R\` | Cargar reporte |
| \`Ctrl + F\` | Buscar casos |
| \`Ctrl + S\` | Guardar datos |
| \`Ctrl + D\` | Duplicar caso |
| \`Ctrl + E\` | Exportar seleccionados |
| \`Ctrl + H\` | Abrir ayuda |
| \`Ctrl + K\` | Búsqueda global |
| \`Ctrl + 1-7\` | Cambiar vista |
| \`Escape\` | Cerrar modal |

---

## PWA: Instalación y uso offline

La aplicación es una **Progressive Web App (PWA)**: se instala como una app nativa,
funciona **sin conexión** y se **actualiza sola** cuando hay una nueva versión.

### Cómo instalar en PC (Windows/Linux)

1. Abrí la app en **Chrome** o **Edge** (servida por **HTTPS**).
2. Hacé click en el botón **"Instalar"** que aparece en la barra superior.
3. Confirmá en el diálogo del navegador. Queda un acceso en el escritorio o el menú de inicio.

> También podés usar el menú del navegador → **"Instalar AppSeguimiento"**.

### Cómo instalar en celular (Android)

1. Abrí la app en Chrome.
2. Tocá **"Instalar"** en la barra superior, o el menú ⋮ → **"Agregar a pantalla de inicio"**.
3. Confirmá. El icono queda en la pantalla de inicio y abre a pantalla completa.

### Cómo instalar en iPhone/iPad (iOS)

1. Abrí la app en **Safari**.
2. Tocá el botón **Compartir** → **"Agregar a pantalla de inicio"** y confirmá.
3. La app abre a pantalla completa desde el icono.

### Actualizaciones y uso offline

- La app detecta automáticamente una nueva versión y ofrece **"Nueva versión disponible"** con botón **Actualizar**.
- Podés ignorarlo y seguir trabajando; se vuelve a ofrecer la próxima vez.
- Los datos nunca se pierden: se guardan localmente (IndexedDB).
- Una vez cargada, la app **funciona completamente sin conexión**. El banner de estado muestra si estás en línea / sin conexión.

### Shortcuts (íconos de acción rápida)

Al instalar en Android se agregan accesos directos: **Panel principal** y **Nuevo caso**.

---

## Deploy

### Vercel

\`\`\`bash
npm run build
# Build command: npm run build
# Output directory: build
# Framework preset: Create React App
\`\`\`

### Netlify

\`\`\`bash
npm run build
# Public directory: build
# Build command: npm run build
# SPA fallback: /*  →  /index.html
\`\`\`

### Servidor propio (Nginx / Caddy / host estático)

\`\`\`bash
npm run build
# Subí el contenido de /build
\`\`\`

**Importante para la PWA:**
- Servir por **HTTPS** (o localhost) — obligatorio para service workers.
- Configurar el servidor para que \`asset-manifest.json\` y \`sw.js\` no se cacheaden de forma agresiva (\`Cache-Control: no-cache\`).
- Para Vercel/Netlify no hace falta nada extra.

### Probar localmente

\`\`\`bash
npm run build
npx serve -s build      # o: npm run preview
# Abrir http://localhost:5000
\`\`\`

El service worker solo se activa en el build de producción (\`npm run build\`).

---

## Documentación

- **Changelog**: todas las novedades desde 1.6.0 en adelante en \`src/docs/CHANGELOG.md\` (y su copia \`public/docs/CHANGELOG.md\`).
- **Contexto técnico del proyecto**: \`PROJECT_CONTEXT.md\` (arquitectura, comandos, gestión de datos y versiones).
`;

export const DOC_CHANGELOG = `# Changelog

Todas las novedades, correcciones y mejoras de AppSeguimiento (antes "Seguimiento de Derivaciones").

Nomenclatura de versiones:
- 1.0.0 — Release principal
- 1.0.x — Bug fixes y cambios de UI sin alterar funciones
- 1.x.0 — Funciones nuevas o correcciones graves

## [1.11.6] - Asistente de llamadas: rediseño del editor y constructor visual

El editor del **Asistente de llamadas** se reorganiza en **7 pestañas en una sola fila**, la **vista previa/validación** pasa a botón de cabecera y el **constructor visual** se convierte en un espacio dedicado a **pantalla completa** sobre el mismo modelo de datos, con un **diagrama horizontal** (izquierda → derecha), una **auto-organización reescrita sin solapes** y **navegación con zoom visible**. Además se corrige el podado del historial de versiones de notas.

### Corregido

- **\`saveVersion\` ya no reporta \`RUNTIME_ERROR\`** (\`o.default.note_versions.where(...).equals(...).orderBy is not a function\`). El podado del historial de una nota usaba \`orderBy(...)\` sobre una **Collection** de Dexie (\`where('noteId').equals(...)\`), y \`orderBy\` sólo existe en **Table**: cada intento de podar tiraba la excepción, se reportaba como error de runtime (operación \`saveVersion\`) y **el historial nunca se podaba** (crecimiento indefinido de \`note_versions\`, tope teórico de 50 versiones por nota sin llegar a aplicarse).
- **Fix**: se usa \`sortBy('createdAt')\`, que devuelve un array ordenado ASC (más viejo primero), y se borra únicamente el excedente (\`length - 50\`), conservando siempre las 50 versiones más recientes. El guardado en sí no se veía afectado (el \`add\` iba antes del fallo), por lo que no hubo pérdida de datos: sólo errores reportados e historial sin límite.
- **Tests de regresión nuevos** (\`src/features/notes/notesStore.versions.test.js\`): podado real a 50 conservando las más recientes por fecha, no podar al llegar exactamente al tope, podado incremental bajo escrituras sucesivas y aislamiento por nota. Verificado que con el código viejo los tests fallan (56/62 versiones) y con el fix pasan.

### Mejorado

- **Editor en 7 pestañas en UNA fila** (§2): orden definitivo **General → Etapas y preguntas → Opciones → Módulos → Campos → Planilla de registros → Estados**. Con ancho insuficiente la fila hace *scroll* horizontal en lugar de romper en dos líneas, sin reducir textos ni ocultar secciones. "Respuestas sugeridas" deja de ser pestaña: su edición pasa a **Opciones**. "Constructor visual" sale de la fila y "Vista previa/validación" pasa a **botón de la cabecera** (toggle con \`aria-pressed\`); cambiar de pestaña la cierra. Ninguna función se pierde.
- **Constructor visual a pantalla completa** (§4): el botón **Constructor** de la cabecera abre un espacio dedicado (A herramientas / B lienzo / C panel de propiedades) en overlay a pantalla completa. **Volver al editor** no pierde cambios: el constructor edita el **mismo modelo** con guardado automático (§10), sin motor paralelo ni editor duplicado.
- **Diagrama horizontal izquierda → derecha** (§5): el inicio queda a la izquierda, cada etapa con sus preguntas en columnas, las ramas corren en paralelo y los finales a la derecha.
- **Auto-organización reescrita** (§6): columnas por profundidad con costes, orden topológico con control de ciclos y apilado sin solapes —antes podía dejar nodos encimados y flechas cruzadas—. Reescribe sólo las **posiciones**: las conexiones funcionales (etapas, preguntas, opciones) no se tocan.
- **Enrutado de flechas sin cruces innecesarios**: arista dentro de la misma columna, salto de una o más columnas por un canal propio y avance corto con curva; la etiqueta se coloca en el segmento más largo de la ruta.
- **Navegación** (§7): barra con **zoom visible** (\`−\` / \`+\` y porcentaje), botón **Ajustar** para encuadrar todo el diagrama, **centrar el nodo** desde su panel de propiedades, y rueda del ratón con zoom al puntero (Ctrl/⌘ dentro del editor; libre a pantalla completa). El piso de zoom baja a **12%** para poder encuadrar guiones largos.
- **Nodos con información resumida** (§8): tipo, nombre, resumen, conexiones y validación en el tooltip del nodo; las etapas se distinguen con un tinte propio para leer la jerarquía de un vistazo. Se conservan crear, seleccionar, editar, conectar, desconectar, duplicar, eliminar y propiedades.
- **Respuestas sugeridas organizadas dentro de Opciones** (§9): por opción aparece su texto con **detección de respuestas idénticas** en el guion (badge de duplicadas + aviso de unificación), las **objeciones** insertables como llaves y un **"Copiar respuesta de otra opción"** para reutilizar texto ya escrito. Comparación literal de texto: **sin IA** ni sugerencias automáticas.
- **Persistencia sin rupturas** (§11): la estructura del guion no cambió, así que no hay migración ni cambio de formato. Las posiciones guardadas se conservan, los speeches previos siguen abriendo igual (auto-organización al abrir) y **no se modifican registros históricos** (casos, notas ni sus versiones).
- **Icono de la app renovado**: \`public/favicon.ico\` pasa a ser el icono nuevo (personas + check en azul) y todo el set se regenera desde ese archivo con \`scripts/generate-icons.js\`: \`favicon.svg\` (PNG embebido, ya que no hay vector original; se quitó el \`<link rel="mask-icon">\`, que exige trazos monocromos), \`icon-192/512\` (+ versiones *maskable*), \`apple-touch-icon\` y los 4 *splash*, todos sobre el fondo \`#0F1520\` de la app.

### Calidad

- **Bump a 1.11.6** en \`src/core/version.js\` (\`APP_VERSION\`), \`package.json\` y \`package-lock.json\`; CHANGELOG (×3 copias byte-idénticas) y README (×3) actualizados; \`docsContent.js\` regenerado.
- **Tests nuevos del rediseño**: layout horizontal (8 en \`grafoSpeech.test.js\`: columnas, orden, ramas paralelas, ciclos e inmutabilidad), geometría de flechas (6 en \`LienzoFlujo.test.js\`) y pestañas/vista previa/respuestas sugeridas (5 en \`InteractivosView.test.jsx\`).

## [1.11.5] - El Asistente de llamadas crea el caso y su evento de calendario

El **Asistente de llamadas** deja de ser un módulo aislado: al confirmar una llamada arma una **ficha del caso** con los datos recolectados durante el speech, la muestra en una **vista previa editable** y, recién con la confirmación explícita del operador, crea el caso en el **módulo existente** y su **evento de calendario** vinculado. Reutiliza \`casos\`, el repositorio de casos, el historial y el motor de citas: no hay IA, ni una base paralela, ni un segundo formulario de casos.

### Navegación

- **Pestaña principal "Asistente"**: la biblioteca de speechs interactivos y el Modo llamada tienen acceso directo y dejan de estar duplicados en Útiles → Speechs, que vuelve a ocuparse sólo de los speechs clásicos. Se mantiene el hash de ruta y el orden de pestañas; abrir la pestaña muestra directamente la biblioteca.

### Ficha del caso

- **NOMBRE** obligatorio, normalizado a MAYÚSCULAS. **TELÉFONO** obligatorio y sólo dígitos. **LOCALIDAD** obligatoria con formato \`CIUDAD, PROVINCIA\`.
- **ART** opcional: se guarda sólo el nombre; el número de lista nunca se escribe en el caso.
- **OCUPACIÓN** obligatoria únicamente cuando el caso es **Enfermedad Profesional**.
- **INGRESO** obligatorio con **fecha \`DD/MM/AA\` y descripción separadas** para editar cada parte; se muestra y se guarda como \`DD/MM/AA - descripción\`. Una parte borrada no se rescata del valor combinado anterior.
- **LESIÓN** obligatoria con las tres partes (\`lesión, zona, tratamiento;\`) editables por separado y resultado compuesto a la vista.
- **HORA** obligatoria: fecha, inicio, duración de 15/30 minutos o personalizada, fin calculado y **operador tomado de la configuración**. Se guarda como \`DD/MM (HH:MM a HH:MM) - NOMBRE DEL OPERADOR\`; si falta el operador no se inventa un nombre.
- **OBSERVACIONES, TAGS y COMENTARIOS** opcionales; los tags se guardan en minúsculas. El **estado final del speech** también queda incluido en la ficha del gestor.

### Estudios jurídicos

- Al completar la localidad se consulta el **directorio de estudios existente** y se muestran **todas** las coincidencias con los datos disponibles (direcciones, ProLegal, entrevistador, etc.). Nunca se autoasigna uno.
- Sin coincidencia se muestra exactamente: \`No se encontró un estudio jurídico asociado a esta localidad. Verificar posible falta de cobertura.\`
- Al cambiar la localidad se recalcula la compatibilidad. Un estudio que dejó de corresponder **se conserva visible** y exige una confirmación aparte ("confirmo conservar esa asignación") antes de crear; nunca se borra en silencio.

### Vista previa y creación

- La vista previa se abre al confirmar la llamada, se puede cerrar y volver, y **permite editar todos los campos**. Cada campo indica completo, pendiente, formato inválido, revisión o falta de cobertura.
- **No se puede crear si faltan obligatorios**; los opcionales nunca se exigen. Además de la confirmación general hay una casilla explícita de creación.
- La creación **revalida la ficha**, arma el caso partiendo de \`casoVacio()\` (mismo modelo que la alta manual), lo guarda con el mecanismo actual y sincroniza el evento de calendario con \`syncCitaEvent\`, vinculado por \`relatedCaseIds\`.
- **Idempotencia**: token por solicitud, clave natural nombre + teléfono limitada a casos creados por el asistente y botón bloqueado durante el intento. Un doble clic o un reintento no duplica casos ni eventos, y no bloquea una alta manual legítima con los mismos datos.
- **Recuperación**: si falla el guardado, la ficha se conserva para reintentar; si el caso se creó pero falló el evento, se informa y el pie de la vista previa permite **reintentar el evento** sin volver a crear el caso.

### Ficha del gestor, historial y estados

- **Ficha del gestor copiable** con los datos de la llamada; incluye \`ART (nro)\` cuando el número existe en el directorio, sin contaminar \`caso.aseguradora\`.
- **Historial**: la creación desde el asistente se distingue de la manual por el origen (\`asistente-llamadas\`) en el evento de creación, sin cambiar el tipo de evento ni los historiales existentes. No se registra una ejecución no confirmada ni se duplican eventos.
- **Estados visibles**: speech en ejecución, datos pendientes, ficha lista, creación confirmada, creación fallida y llamada interrumpida. En todos los casos los datos quedan disponibles para revisar o reintentar.

### Compatibilidad

- No se alteran los casos existentes, la creación manual, los campos del caso, el historial, el calendario, los backups, la importación/exportación ni los speechs. La ficha y el resultado de creación se persisten **dentro de la sesión de llamada existente**; los guiones se extienden con los nuevos destinos de mapeo sin romper los históricos.

### Calidad

- **Tests nuevos**: normalización y validación de la ficha (nombre, teléfono, localidad, ingreso separado, lesión, hora y operador, ocupación condicional), estudios sin autoasignar con mensaje exacto, número de lista sólo en la ficha del gestor, armado del caso, idempotencia y recuperación ante fallos, y la vista previa (confirmación explícita, doble clic, falta de cobertura y estudio incompatible).
- Suite completa en verde y \`npm run build\` compila sin errores.
- **Bump a 1.11.5** en \`src/core/version.js\` (\`APP_VERSION\`), \`package.json\` y \`package-lock.json\`; CHANGELOG (×3 copias byte-idénticas) y README (×3) actualizados; \`docsContent.js\` regenerado.

## [1.11.4] - Correcciones generales de calendario, notas y navegación

Actualización correctiva de módulos generales. No modifica el asistente interactivo de llamadas ni su constructor visual, y no altera la estructura de los casos, los datos históricos ni los módulos fuera del alcance.

### Calendario

- **Borde por estado del caso**: los eventos vinculados muestran un outline con el color del estado **real** del caso (\`relatedCaseIds\`), reutilizando \`getEstadoAccent\` y el catálogo de estados existente. Se actualiza cuando cambia el estado y no duplica la configuración de colores. Los eventos sin caso conservan su apariencia.
- **Abrir el caso desde el evento**: cada chip incorpora una acción accesible para abrir el modal del caso vinculado. El caso se resuelve por id normalizado (string/número) para evitar referencias obsoletas de \`caseContext\`; si no hay caso no se muestra la acción. El click normal del evento sigue abriendo la edición y no se alteran el drag&drop ni las acciones existentes.

### Notas

- **Rediseño de la vista completa**: paneles de lista y editor con superficie, borde y jerarquía propios; cabecera de acciones, plantilla y etiquetas mejor organizadas; bloque separado de casos vinculados; metadatos al pie y área de escritura que ocupa el alto disponible. En pantallas angostas la lista y el editor se apilan sin perder funciones ni reducir innecesariamente el espacio de escritura.
- **Saltos de línea conservados**: normalización texto→HTML **solo para mostrar/editar**, sin reescribir el dato hasta guardar. Los saltos simples pasan a \`<br>\`, las líneas vacías separan párrafos y se conservan los saltos consecutivos legítimos. Aplica a notas históricas, plantillas, texto pegado con varios párrafos, guardado y recuperación; el HTML existente se sanitiza y se conserva. Las previews de lista y búsqueda ya no pegan párrafos ni muestran etiquetas.

### Modal del caso

- **Nuevo orden visual de pestañas**: Reportes → Comentarios → Herramientas → Historial. Se conservan íntegramente contenidos, conteos, acciones y relaciones de datos; la pestaña activa por defecto sigue siendo Herramientas.

### Útiles / Directorios

- **Orden de presentación**: Estudios Jurídicos → Lesiones → Aseguradoras → Tránsito → ProLegal. Solo cambia el orden visual (también para usuarios con un orden persistido anterior): no se renombran directorios ni se modifican datos, búsquedas, formularios, acciones, permisos o persistencia.

### Calidad

- **Tests nuevos**: normalización de contenido de notas (texto plano, párrafos, saltos consecutivos, CRLF, HTML, entidades y previews), color por estado real y resolución de casos del calendario, apertura del caso desde el evento sin disparar la edición, orden de pestañas del modal y orden de Directorios.
- Suite completa en verde (149 archivos / 1579 tests) y \`npm run build\` compila sin errores.
- **Bump a 1.11.4** en \`src/core/version.js\` (\`APP_VERSION\`), \`package.json\` y \`package-lock.json\`; CHANGELOG (×3 copias byte-idénticas) y README (×3) actualizados; \`docsContent.js\` regenerado.

## [1.11.3b] - Hotfix de búsqueda en ProLegal

ProLegal actualizó su buscador y la ruta de resultados pasó de \`/search\` a \`/buscar\`. El acceso desde el nombre del caso ahora usa la URL vigente: no es un rediseño de ProLegal ni cambia datos del caso.

### Corrección

- **URL de búsqueda**: se arma \`https://prolegal.com.ar/buscar?q=<nombre>\` con \`encodeURIComponent\`, en lugar de la ruta anterior. Soporta nombres y apellidos simples o compuestos, tildes, Ñ, espacios múltiples y caracteres especiales.
- **Nombre intacto**: el nombre almacenado del caso no se modifica ni se reescribe para construir el enlace; sólo se normaliza una copia para la URL.
- **Alcance acotado**: cambia únicamente la ruta de ProLegal. No se tocan el directorio, los datos de los casos ni otras búsquedas de la aplicación.

### Calidad

- **Tests**: se fijan el formato exacto, la ausencia de \`/search\` y la codificación de tildes/Ñ/espacios/especiales, más el click real que abre la ventana.
- Suite de pruebas en verde y \`npm run build\` compila sin errores.
- **Bump a 1.11.3b** en \`src/core/version.js\` (\`APP_VERSION\`), \`package.json\` y \`package-lock.json\`; CHANGELOG (×3 copias byte-idénticas) y README (×3) actualizados.

## [1.11.3] - Plantillas de registro vinculadas a los speeches

El Asistente (Interactivo) de Llamadas suma **plantillas de registro por speech**: el operador define una vez qué datos necesita la llamada y el **Modo llamada** los muestra, los autocompleta desde las respuestas y los guarda en el **caso asociado**. Se integra con el constructor visual (1.11.1) y el Modo llamada (1.11.2) reutilizando el modelo v2 y el módulo de casos existente: no hay IA, dependencias nuevas ni una base de datos paralela.

### Plantilla de registro

- **Campos a nivel speech** con id interno estable: nombre visible, descripción/ayuda, tipo, obligatorio/opcional, valor predeterminado, opciones y orden. Se suman a los campos por etapa de 1.11.0 sin duplicar datos ni romper guiones viejos.
- **10 tipos**: texto corto/largo, número, fecha, hora, selección única/múltiple, sí/no, casilla y observaciones. Los valores se normalizan y validan por tipo (número, fecha \`AAAA-MM-DD\`, hora \`HH:MM\` y opciones contempladas).
- **Condiciones de visibilidad genéricas**: cualquier campo puede depender de otro con operadores igual/distinto/incluye/no incluye/con valor/sin valor. No hay condiciones hardcodeadas del speech ART.
- **Vinculación explícita desde el constructor visual**: cada respuesta puede completar uno o varios campos por id (nunca por nombre escrito). Los derivados se recalculan al cambiar respuestas anteriores.
- **Administración de la plantilla** en el editor: crear, editar, eliminar con advertencia de referencias, ordenar, definir mapeo al caso y probar con la vista previa existente.

### Modo llamada

- **Panel "Registro"** lateral/desplegable con todos los campos visibles, completitud, obligatorios pendientes y distinción **AUTOMÁTICO / MANUAL**. El speech de la etapa mantiene la prioridad visual; los campos asociados a la etapa se muestran junto a la conversación.
- **Recálculo ante cambios**: al modificar una respuesta se recalcula la visibilidad. Los datos automáticos que dejan de corresponder se limpian; los manuales **nunca se borran solos** y quedan marcados como incompatibles hasta que el operador los revise.
- **Cierre en dos pasos**: finalizar la llamada y después **confirmar el registro**. El resumen es editable, los obligatorios bloquean salvo que se elija explícitamente un **guardado parcial** (queda como pendiente).
- **Asociación explícita a un caso existente**: elegido en el cierre, el registro se guarda en \`registrosLlamada\` del caso y en su historial. Sin caso seleccionado la llamada se confirma igual pero no se escribe en el módulo; **nunca se crean casos automáticamente**. Sólo se completan campos mapeados y vacíos, sin pisar datos manuales.
- **Historial inmutable**: cada entrada conserva speech id, versión, fecha/hora, estado final, resultado, datos, origen y estado (\`recopilado\` / \`pendiente\` / \`confirmado\`). Editar el speech después no altera registros históricos.

### Validaciones y compatibilidad

- **Validación de configuración y datos**: obligatorios, tipos, opciones inválidas, valores predeterminados, asociaciones huérfanas, condiciones inválidas, referencias inexistentes e ids duplicados. El editor permite borradores incompletos y el cierre admite guardado parcial.
- **Duplicar e importar/exportar**: la plantilla se copia con ids nuevos y referencias re-apuntadas; el JSON sigue siendo v2 e incluye plantilla, condiciones y mapeos. Los backups normalizan \`registrosLlamada\` como lista y los archivos viejos se importan sin plantilla (lista vacía).
- **Ejemplo ART actualizado**: sus campos se migran a la plantilla conservando ids y asociaciones, con condiciones y mapeos al caso (lesión, localidad, estudio, horario, teléfono y observaciones). Sigue siendo válido y normalizable de forma idempotente.

### Calidad

- **Tests nuevos**: motor de plantillas (normalización, defaults, condiciones, validación, resumen y mapeo), integración con el Modo llamada (auto/manual, recálculo, parcial, confirmación e historial) y roundtrip de import/export con plantilla.
- Suite completa en verde y \`npm run build\` compila sin errores ni warnings.
- **Bump a 1.11.3** en \`src/core/version.js\` (\`APP_VERSION\`), \`package.json\` y el \`package-lock.json\`; CHANGELOG (×3 copias byte-idénticas) y README (×3) actualizados; \`docsContent.js\` regenerado (\`node scripts/build-docs.js\`).

## [1.11.2] - Modo llamada para ejecutar speeches

El Asistente de Llamadas suma un **Modo llamada**: una pantalla enfocada en la conversación real que ejecuta el mismo guion con el **mismo motor** de la 1.11.0 y permite retomarlo después. La ejecución anterior sigue disponible como **Vista rápida** (play de la tarjeta) y la vista previa del constructor no cambia. No hay IA, dependencias nuevas ni cambios en los speeches.

### Pantalla de llamada

- **Acceso desde la biblioteca**: la acción principal de cada tarjeta es "Modo llamada"; con una llamada guardada pasa a "Retomar" + "Nueva llamada" + "Descartar", con badge "Llamada pendiente" y fecha del último avance. "Iniciar Speech" del editor abre la misma pantalla.
- **Lectura enfocada**: overlay de pantalla completa con etapa y objetivo, speech en tamaño de lectura, pregunta/intervención, respuesta sugerida, acción del operador, datos a registrar y registro de la etapa. Sin porcentajes globales ni datos técnicos del constructor.
- **Un toque elige, "Continuar" confirma**: tocar una opción muestra la respuesta sugerida y el destino real ("Continúa en: Etapa N · …") para poder leer antes de hablar; el avance lo decide siempre \`resolverDestino\` (sin ramas hardcodeadas).
- **Recorrido honesto**: breadcrumb de las etapas realmente visitadas, sin repetir bucles, más "Etapa X de N del guion" como referencia del guion completo. Atrás, reinicio de la llamada y fin del recorrido con acciones explícitas.
- **Gate de datos obligatorios**: no se avanza hasta completar los campos obligatorios de la etapa; el aviso enumera los pendientes y usa la misma regla que la Vista rápida.
- **Apoyo sin salir**: Instrucciones (descripción del guion, objetivo de la etapa, reglas y módulos referenciados), Objeciones (búsqueda, copia y registro de consultadas) y Resumen editable (campos, notas y objeciones consultadas). Cerrar un panel vuelve al mismo punto sin alterar el recorrido.
- **Finalización revisada**: elegir estado final, ver el resumen y confirmar; el botón queda bloqueado sin estado cuando el guion los define. No se marca una derivación como confirmada sin aceptación explícita.
- **Cambio de respuesta con impacto**: al cambiar una respuesta anterior se muestran las respuestas posteriores que se descartan y los datos afectados; se aplica solo con confirmación. Los valores escritos a mano se conservan y solo se limpian los autocompletados que siguen intactos.
- **Salida en 3 caminos**: finalizar, cancelar sin guardar o conservar la llamada para retomarla. El overlay no se cierra por clic afuera ni con Escape sin pasar por esa decisión.

### Llamadas pendientes

- **Persistencia local por guion** en \`llamadas-en-curso-art-tracker\` vía \`useStorage\`: guarda posición, camino, respuestas, registro, notas y objeciones consultadas. No viaja en export/backups, no crea historial oculto y se limpia con "borrar todo", al eliminar los útiles o al eliminar el guion.
- **Retomado seguro**: la sesión se valida contra el guion actual. Si solo cambió la versión se avisa al retomar; si la etapa, pregunta u opción ya no existe, no se retoma a ciegas: se avisa y se descarta el pendiente roto.
- **Empezar de cero** con una llamada guardada pide confirmación antes de descartarla.

### Integración y límites

- **Un solo motor**: \`llamada/sesionLlamada.js\` (puro) + \`useSesionLlamada\` concentran navegación, gates, asignaciones, cambio de respuesta y finalización. \`SpeechRunner\` los consume conservando su DOM y aria-labels (Vista rápida y vista previa del constructor); \`ModoLlamada\` reutiliza los mismos paneles (\`RunnerPaneles\`) y helpers.
- **Integración limitada a propósito**: al finalizar solo se registra el estado final y el resumen en pantalla. No crea ni modifica casos o derivaciones, no envía datos y no agrega un editor paralelo.

### Calidad

- **24 tests nuevos**: motor de sesión (gate, asignaciones, atrás, análisis/aplicación del cambio, finalización, normalización y reinicio), pantalla de llamada (lectura, elección + Continuar, gate, finalización revisada, paneles, cambio de respuesta, salida de 3 caminos y guion cambiado) y biblioteca (abrir/guardar/retomar, nueva llamada confirmada, descartar, borrado en cascada y aviso de versión).
- Suite completa en verde y \`npm run build\` compila sin errores ni warnings.
- **Bump a 1.11.2** en \`src/core/version.js\` (\`APP_VERSION\`), \`package.json\` y el \`package-lock.json\`; CHANGELOG (×3 copias byte-idénticas) y README (×3) actualizados; \`docsContent.js\` regenerado (\`node scripts/build-docs.js\`).

## [1.11.1] - Constructor visual de flujos interactivos

El Asistente (Interactivo) de Llamadas suma una **novena sección** para ver y editar el guion como un diagrama de flujo. No es un editor paralelo ni un segundo modelo de datos: el constructor trabaja sobre el mismo speech v2, con los mismos mutadores, el mismo \`onChange\` y la misma validación. El editor tradicional, el árbol, la importación/exportación y los guiones existentes siguen intactos.

### Constructor visual (nueva sección)

- **Grafo colapsado y legible**: nodos de Inicio, Etapa, Pregunta/Decisión, Finalización y Fin. Las respuestas son **puertos de salida** de su pregunta (no nodos sueltos), y la respuesta sugerida, la acción, la finalización y los datos se muestran como badges. El guion ART de ejemplo queda en 30 nodos en lugar de ~90, sin perder información.
- **Edición integrada por tipo de nodo**: el panel de propiedades cambia según el nodo (título y speech de la etapa, texto y obligatoriedad de la pregunta, respuestas con destino/estado/módulo, nombre del estado final, etapa inicial) y reutiliza los mutadores de 1.11.0. Crear, duplicar, mover y eliminar (con confirmación) etapas, preguntas y respuestas.
- **Conexiones accesibles**: se elige el puerto de una respuesta y luego la etapa, finalización o el Fin del guion de destino (también disponible como \`select\` en el inspector). Desconectar devuelve la respuesta al avance automático. Las reglas del grafo son idénticas a \`resolverDestino\`: \`finalizaLlamada\` gana, el destino válido entra a esa etapa y sin destino avanza en línea.
- **Lienzo propio con pan, zoom, arrastre y auto-organizar**, sin librerías de diagramas. Las posiciones se guardan en \`speech.layout\` (opcional y cosmético) y se sanean al importar; mover un nodo no reorganiza el resto.
- **Deshacer/rehacer local a la sesión** del constructor, con coalescencia de tecleo (una ráfaga en el mismo campo es un solo paso) y snapshots acotados. No toca el storage por fuera del guardado automático del editor.
- **Validación navegable**: cada error o advertencia lleva al nodo que lo origina. Los errores bloquean la ejecución pero **nunca el guardado del borrador**; las advertencias nuevas (etapas sin preguntas, preguntas sin respuestas, sin finalización, estados sin uso) solo se muestran dentro del constructor para no alterar el checklist histórico del editor tradicional.
- **Vista previa del recorrido** reutilizando \`SpeechRunner\` en modo \`preview\`, sobre el borrador vivo y sin persistir nada. Permite recorrer guiones con errores (con aviso visible), probar ramas y finalizaciones, y cerrar sin confirmación porque no hay una llamada real en curso.
- **Eliminación segura**: al borrar una etapa se listan las respuestas que apuntan a ella y se elige el nuevo destino (o quitar la conexión), sin dejar referencias rotas.

### Compatibilidad y datos

- **\`layout\` opcional sin subir el formato**: los archivos exportados siguen siendo v2 y una instalación 1.11.0 los importa ignorando la clave. Un layout corrupto se descarta sin rechazar el guion. \`duplicarSpeech\` no arrastra posiciones para que la copia se auto-organice.
- **Sin cambios destructivos**: no se borran funciones ni se reescriben guiones; la normalización v1→v2 y los contratos de validación/advertencias se conservan.

### Calidad

- **36 tests nuevos** para el grafo (mapeo, reglas de conexión, layout y vista ajustada), el historial, el constructor (selección/edición, conectar/desconectar, deshacer/rehacer, auto-organizar, validación navegable, borrado con referencias y vista previa) y el layout en export/import.
- Suite completa en verde (142 archivos, 1498 tests) y \`npm run build\` compila sin errores ni warnings.
- **Bump a 1.11.1** en \`src/core/version.js\` (\`APP_VERSION\`), \`package.json\` y el \`package-lock.json\`; CHANGELOG (×3 copias byte-idénticas) y README (×3) actualizados; \`docsContent.js\` regenerado (\`node scripts/build-docs.js\`).

## [1.11.0] - Asistente (Interactivo) de Llamadas: etapas, registro y guion ART de ejemplo

Rediseño completo del módulo antes llamado "Speechs Interactivos". El guion ahora se organiza en etapas, preguntas y opciones ramificadas; el operador puede registrar la llamada, volver atrás, saltar o completar etapas sin perder datos, y exportar/importar los guiones en un JSON versionado. No hay migraciones destructivas: los guiones guardados en el formato anterior se normalizan al leerse y se persisten en el formato nuevo al primer cambio o importación.

### Motor por etapas, preguntas y ramificaciones

- **Modelo v2** (\`interactiveSpeechModel.js\`): cada etapa (\`steps\`) contiene \`preguntas[]\` y cada pregunta \`opciones[]\` con destino, respuesta sugerida, acción del operador, datos a registrar, asignaciones automáticas a campos, \`requiereAclaracion\`, \`finalizaLlamada\`, \`estadoFinalId\` y \`moduloId\`.
- **Navegación flexible**: avanzar, retroceder, saltar a una etapa, marcar/desmarcar completada y reiniciar sin perder lo registrado. Una opción sin destino avanza en línea (ya no es un error de validación).
- **Normalización idempotente v1→v2**: los guiones viejos (opciones sueltas en la etapa) se migran en memoria al leerlos; el editor nunca ve la forma anterior y la app no reescribe el almacenamiento por sí sola.
- **Registro de llamada en memoria**: 8 tipos de campo (texto corto/largo, selección única/múltiple, sí/no, fecha, hora, observaciones), valores conservados al navegar entre etapas y resumen final editable. No se vincula a expedientes ni se guarda como historial.
- **Módulos transversales** (objeciones, inconvenientes, prestaciones) referenciables desde cualquier opción, con las objeciones resolubles por llave \`{OBJECION:id}\`.

### Editor en 8 secciones

- **General, Etapas y preguntas, Opciones, Respuestas sugeridas, Módulos, Campos, Estados y Vista previa/validación** como segmented control (\`role="tablist"\`), con el árbol de flujo siempre visible, la cabecera (nombre, descripción, validación e "Iniciar Speech") fija y el checklist de errores/advertencias a la vista.
- **Borrador siempre guardable**: se puede salir y volver sin completar; la validación bloquea la ejecución, no la edición.
- **Mensajes accionables con ubicación** (etapa/pregunta/opción/campo), detección de IDs duplicados, referencias inexistentes y campos inválidos.

### Exportación e importación JSON

- **Envelope versionado v2** con \`type\`, \`version\`, \`fechaExportacion\`, \`appVersion\` y \`speechs[]\`; migración encadenada 0→1→2 y rechazo explícito de formatos futuros.
- **Importación con vista previa y confirmación**: estrategias por conflicto (agregar, copia, reemplazar, omitir), IDs regenerados en las copias, errores con ubicación y archivo \`.json\`.
- **Las objeciones viajan en un snapshot del módulo** y se fusionan por ID sin sobrescribir las del usuario. El export no incluye datos personales de la llamada.

### Ejecución y UI

- **Runner rediseñado**: cabecera con progreso y pill "ETAPA n / total", speech en área cómoda con botón copiar, flujo de dos pasos (elegir opción → confirmar "Continuar"), navegación Atrás / Ir a etapa / Marcar completada / Reiniciar, y paneles de Objeciones y Resumen accesibles sin salir de la llamada.
- **Cierre gateado** cuando hay datos en curso y diseño responsive en todas las secciones.
- **Renombre visible**: "Speechs Interactivos" pasa a **"Asistente (Interactivo) de Llamadas"** en la navegación, Ayuda, FAQ, glosario, tour y Configuración.

### Guion de ejemplo ART

- **Guion operativo completo** derivado del documento de trabajo: 8 etapas, 9 estados finales, 12 objeciones frecuentes, 3 módulos y las reglas operativas como contenido editable (no codificadas en el motor).
- **Seed solo desde el estado vacío** ("Crear guion de ejemplo ART"), idempotente por ID, con fusión de las 12 objeciones sin duplicar ni pisar las existentes.

### Calidad

- Tests nuevos/actualizados para modelo v2, IO, runner, editor, vista y ejemplo ART; suite completa y build de producción verificados.

## [1.10.11] - Transformador de texto, modal del caso por pestañas y reportes solo desde Reporte rápido

Se salta la 1.10.10. Reúne el pedido de transformación de texto para Notas y Reportes (estilo mayusculasminusculas.ar), el rediseño del modal del caso con sus 4 secciones como pestañas y varias limpiezas de consistencia visual: sin alta de reportes en los modales del caso, sin objeciones, sin pills "+N" y con iconos en los labels de la ficha.

### Transformador de texto (Notas y Reportes)

- **6 modos compartidos** (\`src/utils/textCase.js\`): MAYÚSCULAS, minúsculas, Tipo oración, Tipo Título, aLtErNaR y Quitar espacios de más, con las decisiones de borde documentadas en el propio archivo (signos invertidos, dígitos que "usan" el turno de mayúscula, no-letras que no mueven el alternador, líneas vacías que no se borran).
- **\`TextCaseToolbar\`** (nuevo componente común, \`role="group"\` con aria-label por uso): bajo el TextArea de contenido de nota (Notas inline), bajo "Texto del reporte" de Reporte rápido y en su input de edición, y en el input de edición de reporte de VerCasoModal y CasoEditModal. Títulos y campos cortos (DD/MM) quedan fuera. Los botones son **grandes tipo botón** (\`.textcase-btn\` en globals.css: radio 6px, borde definido, superficie sólida, icono + etiqueta de 12px, hover y press en acento) — no pills chicas — y aplican una **respuesta visual**: tras clickear, el botón queda 900ms en verde con check (estado \`--ok\` con timeout con cleanup) y vuelve a su icono.
- **MenuBar de tiptap** (NotesEditor): 6 botones nuevos con sus iconos que transforman todo el documento preservando marcas (negrita/cursiva) y estructura (párrafos/listas/títulos) — los modos se aplican por nodo de texto; si una oración está partida por una negrita, cada trozo se trata como inicio de oración (tradeoff documentado a cambio de no perder formato).
- **El guardado ya no reescribe el formato**: se quitó \`capitalizarSiMayus\` de las 7 rutas de guardado/edición de reportes — antes, cualquier texto en mayúsculas se revertía a "Primera mayúscula + resto minúsculas" al guardar, anulando la elección explícita de la toolbar.

### Modal del caso: 4 secciones como segmented control

- **Herramientas / Comentarios / Historial / Reportes** ahora son pestañas (icono + etiqueta + conteo, \`role="tablist"/"tab"/"tabpanel"\`, patrón de LiquidacionesConfig): una sola visible a la vez, default Herramientas. Reemplazan a 6 acordeones independientes con un único estado \`seccionActiva\`.
- **Herramientas absorbe Notas y Eventos vinculadas** (sub-bloques estáticos con sus conteos) más las acciones rápidas Notas/Calendario y sus formularios inline.
- **Historial lazy de verdad**: \`CaseTimeline\` solo se monta cuando su pestaña está activa.
- **Ancla del tour recuperada**: el tab Herramientas lleva \`data-tour="herramientas"\` (el paso 15 del tour apuntaba a un selector que no existía en el DOM) y su descripción ya no menciona objeciones.
- **Altura estable al cambiar de pestaña**: los 4 paneles comparten \`min-h-[22rem]\` como línea base — el modal deja de "brincar" al pasar de una pestaña a otra (cada panel tenía su propia altura natural) y solo crece cuando la pestaña activa tiene más contenido que la base, hasta el \`max-h\` del body con su único scroll.
- **Historial de reportes en tarjetas grandes** (panel Reportes del modal y sección "Historial de reportes" de Reporte rápido): tarjetas \`p-3\` con badge de origen en \`md\` + chip de fecha arriba, texto en su propia línea a \`text-sm\` con interlineado (antes iba inline con el badge y quedaba apretado), rail de color del origen (OP/PA/EJ) en el borde izquierdo para escanear la lista, cabecera con icono + conteo, estado vacío punteado y botones de editar/borrar con borde y área táctil más grandes.

### Limpiezas de la ficha del caso

- **Sin objeciones en el modal**: se eliminó la sección y el paso de props \`condicionales\`/\`speechs\`/\`objeciones\` desde App.jsx; Útiles, Configuración y Speechs quedan intactos. De paso quedó sin uso \`navigateContextual\` (solo alimentaba las pills y devolvía vacío para ART/estudio desde 1.5.1) y también se eliminó.
- **Sin alta de reportes en VerCasoModal y CasoEditModal**: se conservan edición y borrado (con la toolbar nueva en la edición); el alta vive solo en "Reporte rápido" (bajaron los estados \`nuevoReporte*\`, \`agregarReporte\`, el input "Agregar novedad...", el OrigenSelector/TemplateSelector de alta y los botones Agregar).
- **Sin pills "+N"** de casos con misma ART/Estudio Jurídico: bajaron los memos \`casosByInsurer\`/\`casosByLawFirm\`, sus imports de \`caseRelations\` y las props \`casos\`/\`onNavigateInsurer\`/\`onNavigateLawFirm\`; Aseguradora y Estudio Jurídico muestran el valor en texto puro como el resto de los campos.
- **Icono en los 13 labels** del grid de información (Nombre→User, Teléfono→Phone, Localidad→MapPin, Aseguradora→Building2, Profesión→Briefcase, Fecha→CalendarDays, Ingreso→LogIn, Lesión→HeartPulse, Tipo de Ingreso→ClipboardList, Cita→CalendarClock, Estudio Jurídico→Scale, Etiquetas→Tag, Observaciones→Info); los botones de copiar se conservan.

### Pruebas, build y versionado

- **18 tests nuevos**: \`textCase.test.js\` (6: los 6 modos con sus bordes), \`TextCaseToolbar.test.jsx\` (4: botones, transformación por clic, integración stateful y guardia sin onChange) y \`VerCasoModal.test.jsx\` reescrito (8: tabs y default, cambio de panel único, sin objeciones, panel Reportes sin alta, toolbar al editar, sin pills +N, iconos en labels y Cerrar).
- **Fix de fecha preexistente en \`OperatorLiquidaciones.test\`**: el segundo render del test de recálculo volvía al mes actual (el view no persiste el período) y desde el 1/11/2026 —cuando "mes actual" dejó de ser octubre— nunca encontraba la liquidación preparada; el fallo se reprodujo en HEAD limpio \`ed25ebd\` (ajeno a esta release) y se reapunta el período a octubre tras el remontaje, como ya hacía \`preparar()\`.
- Suite completa en verde (138 archivos, 1402 tests) y \`npm run build\` compila sin errores ni warnings.
- **Bump a 1.10.11** en \`src/core/version.js\` (\`APP_VERSION\`), \`package.json\` y el \`package-lock.json\`; CHANGELOG (×3 copias byte-idénticas) y README (×3) actualizados; \`docsContent.js\` regenerado (\`node scripts/build-docs.js\`).

## [1.10.9] - Reparación completa de las 3 bases y diagnóstico honesto post-reparación

Corrige los dos gaps encontrados en uso real de la reparación de la 1.10.8 (usuario que reparaba, veía desaparecer los casos y el error "Historial ilegible" persistía igual, incluso borrando el IndexedDB desde F12): la reparación **no tocaba la tercera base** (\`AppDiagnostics\`, el log de errores, cuyo archivo dañado re-aprieta la bandera de pérdida con cada \`reportError\`) y, cuando el drop se completaba pero las lecturas seguían fallando (borrado bloqueado por otra pestaña/PWA, u origen distinto), la app mostraba el **mismo error sin ningún diagnóstico** de por qué la reparación no bastó.

### P1 — Reparación profunda de las TRES bases (\`storageRepair.js\`)

- **\`AppDiagnostics\` incluida en el drop**: \`repararAlmacenamientoLocal()\` ahora cierra y borra \`AppData\` + \`CasesDB\` **+ \`AppDiagnostics\`**. Antes, un archivo de log dañado hacía que cada escritura de \`reportError\` volviera a registrar la pérdida para siempre, sin que la app tuviera forma de curar esa base.

### P2 — Diagnóstico honesto post-reparación (marca \`app-repair-pending\`)

- **Marca de reparación en localStorage** (\`app-repair-pending\`, TTL 15 min): se setea ANTES del drop (sobrevive a cuelgues) y se consume one-shot. Si las lecturas siguen fallando DESPUÉS de un drop exitoso, \`registrarPerdidaAlmacenamiento\` adjunta \`trasReparacion: true\` al detalle del estado.
- **Guía específica en el banner**: con \`storageLostDetail.trasReparacion\`, el banner muestra: "La reparación se completó pero el almacenamiento sigue dañado: el problema no está en las bases que la app puede recrear" + pasos concretos (cerrar pestañas y PWA, "Clear site data" desde F12 → Application → Storage en el origen correcto, o revisar si la app corre en otra URL). El "no repara nada" se convierte en un diagnóstico accionable.
- **Limpieza sin ruido**: si las lecturas salen bien, \`verificarDatosPostCarga\` descarta la marca huérfana; si el drop falla (\`bloqueado\`/\`error\`), \`storageRepair\` la elimina para no inducir diagnósticos falsos; \`__resetStorageHealthParaTest\` también la limpia.

### P3 — Reparación junto al "Historial ilegible" (Configuración → Datos)

- **Botón "Reparar base de datos"** bajo el propio mensaje de historial ilegible (Configuración → Datos), con la misma **doble confirmación** ("Sí, borrar y recrear la base" / Cancelar) del banner y Diagnóstico: la salida destructiva queda a un clic en el lugar exacto donde el usuario ve el problema. Fallo/bloqueo informado por toast con el mismo guion ("cerrá TODAS las ventanas del sitio").

### Reubicación de la configuración de Liquidaciones

- **De la tab General a la tab Productividad**: la sub-sección "Liquidaciones" de Configuración ahora vive en la tab **Productividad** (tras "Productividad personal"), de donde se alimenta Mi Espacio — pedido para tenerla junto a las funciones personales. El texto de ayuda en línea del módulo y el README apuntan a la nueva ruta ("Configuración → Productividad → Liquidaciones"); las menciones de la 1.10.5 en este CHANGELOG quedan como registro histórico de esa entrega. Cubierto por un test de navegación que fija que Liquidaciones está en Productividad y ya no en General.

### Corrección de implementación interna

- El detalle de pérdida vive en **\`storageLostDetail\`** (store \`systemStatusStore\`); la primera iteración de la guía leyó \`storageLost.trasReparacion\` (boolean) y no hubiera renderizado nada — corregido y cubierto por tests que fijan el contrato del store.

### Pruebas, build y versionado

- **9 tests nuevos en verde**: \`storageHealth\` (marca one-shot con \`trasReparacion\`, marca vencida sin etiquetar errores actuales, regresión sin marca y limpieza por verificación), banner (guía de Clear site data presente/ausente), Configuración (doble confirmación del botón de reparación junto al historial ilegible, toast de bloqueo y que la reparación NO se ofrece sin pérdida activa) y navegación (Liquidaciones vive en Productividad y ya no en General); además aserciones nuevas en \`storageRepair\` (las 3 bases, marca presente en éxito y ausente en fallo).
- Suite completa en verde (136 archivos, 1387 tests; los 2 flakes de saturación de la corrida completa re-verificados aislados) y \`npm run build\` compila sin errores ni warnings.
- **Bump a 1.10.9** en \`src/core/version.js\` (\`APP_VERSION\`), \`package.json\` y la línea de versión del \`package-lock.json\`; CHANGELOG (×3 copias byte-idénticas) y README (×3) actualizados; \`docsContent.js\` regenerado (\`node scripts/build-docs.js\`).

## [1.10.8] - Export resistente, reparación profunda y snapshot local ante bases dañadas

Continúa la línea 1.10.6 (detectar la pérdida) y 1.10.7 (diagnosticarla sin mentir): esta versión hace que la app pueda **rescatarse sola** cuando Chromium pierde los archivos de IndexedDB. Además corrige dos bugs reales encontrados al implementar: el "Restaurar desde archivo" del banner de pérdida **nunca funcionó en producción** (se le pasaba el wrapper de \`parseBackupJSON\` a \`importBackup\`, que validaba "no es un backup" y fallaba siempre), y el "Borrar todos los datos" **abortaba en silencio el vaciado completo** al tropezar con la tabla dañada (además de no incluir las tablas de liquidaciones).

### A) Export resistente con salvamento de datos legibles

- **\`leerTablaSalvamento\` en \`backupService\`**: el export dejó de ser todo-o-nada. Si \`toArray()\` lanza la familia pérdida, se enumera el índice de claves (suele seguir legible) y se lee registro por registro aislando el(los) irrecoverable(s); si la enumeración falla, una sonda de tipo de clave decide si corresponde **bisección numérica** del espacio de claves (tablas \`++id\`: notes, events, case_history…) con presupuesto de rangos — con claves string no hay forma segura de acotar rangos y la tabla queda marcada \`ilegible\`, nunca "vacía". Un error ajeno a la familia pérdida sigue propagándose como antes.
- **\`backup.salvage\`**: las tablas/registros no legibles quedan registrados en \`{ tabla, registros, ilegible? }\` **fuera de \`data\`** — el checksum sigue cubriendo solo lo exportado y la validación de archivos no cambia.
- **\`downloadBackup\` ahora SÍ funciona con la base dañada** (era el "Descargar lo disponible" del banner que fallaba) y devuelve \`salvage\`; la UI (banner y Configuración → Datos) avisa "Backup PARCIAL descargado/exportado — no se pudo leer: notas: 1 registro(s) perdido(s)…" con \`describirSalvage()\`.
- **Import consciente del salvamento**: las tablas marcadas en \`salvage\` **no se vacían** (el \`[]\` exportado es el daño, no un borrado): se conservan los datos locales, se advierte en \`warnings\` y los conteos de la huella se toman del estado **local** para no pisar la evidencia de pérdida con ceros. El guard anti-vaciado de casos queda exento cuando \`cases\` viene marcada.

### B) Reparación profunda del almacenamiento (\`storageRepair.js\`)

- **\`repararAlmacenamientoLocal()\`**: única vía de curar "Data lost due to missing file" desde dentro de la app — \`indexedDB.deleteDatabase()\` de **AppData y CasesDB completas** (un \`.clear()\` de tablas NO cura el estado: el clear sobre el registro dañado vuelve a fallar). Cierra las conexiones locales, borra con manejo de \`blocked\` (timeout de 8 s → "cerrá todas las pestañas") y de errores, y recarga.
- **A propósito NO toca la huella ni la bandera**: tras el drop + recarga, la verificación post-carga compara la huella previa con la base nueva y dispara la alarma "notas: X → 0" con "Restaurar desde archivo" a un clic (el usuario ve exactamente qué perdió).
- **UI con doble confirmación**: botón "Reparar base de datos" en el banner de pérdida (variante A, flujo en dos pasos: "Sí, borrar y recrear la base" / Cancelar) y tarjeta "Reparación del almacenamiento local" en Configuración → Sistema → Diagnóstico, con el aviso de descargar un backup antes.

### C) "Borrar todos los datos" sin abortos silenciosos

- **Clears individuales con try/catch por tabla** en \`eliminarTodosLosDatos\`: una tabla dañada ya no aborta en silencio el vaciado del resto; lo que no se pudo vaciar queda registrado (\`tablasFallidas\`), se reporta al Diagnóstico y el toast informa "Datos eliminados (parcial): no se pudo vaciar X…" en lugar de mentir con "Todos los datos eliminados".
- **Huella condicional**: \`confirmarRecuperacionDatos(… 0)\` solo corre si **nada** falló — si alguna tabla quedó con datos, la huella no se pisa con ceros (la evidencia sigue siendo válida).
- **Tablas que faltaban**: \`liquidaciones\`, \`liquidacion_top\` y \`liquidacion_config_history\` (1.10.4/1.10.5) sobrevivían al "borrar todo"; ahora entran en la lista.

### D) Snapshot de emergencia en localStorage

- **\`backup-last-snapshot\`**: tras cada backup automático exitoso se guarda copia JSON del backup en localStorage — un origen independiente de IndexedDB, así la copia sobrevive justamente cuando más se necesita (a ~4,5 MB se informa \`limite\` y no se guarda; cuota agotada se informa sin romper el flujo). La clave queda **fuera del whitelist del adapter**: no viaja dentro del campo \`storage\` de los backups (evita crecimiento recursivo) ni se pisa con restores de configuración.
- **\`runAutoBackup\` guarda el snapshot ANTES de depender de \`auto_backups\`** (que puede estar dañada): si la escritura del historial falla, el resultado informa \`snapshotGuardado: true\` y la UI explica que la copia SÍ existe y cómo restaurarla.
- **Restauración desde la UI**: botón "Restaurar snapshot local" en el banner de pérdida y en Configuración → Datos (con confirmación en dos pasos), vía \`restaurarSnapshotLocal()\` — mismo camino de seguridad que un archivo (validación + import atómico con rollback).
- **"Borrar todos los datos" también elimina el snapshot** (\`limpiarSnapshotLocal()\`): una eliminación deliberada no puede dejar datos restaurables escondidos.

### Pruebas, build y versionado

- **31 tests nuevos en verde**: salvamento de export (base sana sin \`salvage\`, aislamiento de registro dañado, tabla string ilegible, bisección numérica y error ajeno a la familia), import con salvamento (conserva local en notes/cases y regresión sin salvage), \`describirSalvage\`, \`storageRepair\` (feliz/bloqueada/error/excepción), snapshot local (guardar/límite/cuota/limpiar/restore + \`runAutoBackup\` con historial dañado), banner (args correctos de import con y sin checksum, archivo inválido, descarga con salvamento, reparación en dos pasos, snapshot) y Diagnóstico (tarjeta de reparación).
- Suite completa en verde (136 archivos, 1378 tests; 3 flakes de saturación re-verificados aislados) y \`npm run build\` compila sin errores ni warnings.
- **Bump a 1.10.8** en \`src/core/version.js\` (\`APP_VERSION\`), \`package.json\` y la línea de versión del \`package-lock.json\`; CHANGELOG (×3 copias byte-idénticas) y README (×3) actualizados; \`docsContent.js\` regenerado (\`node scripts/build-docs.js\`).

## [1.10.7] - Diagnóstico honesto de backups ante pérdida de almacenamiento

Corrección de los síntomas reportados sobre la 1.10.6 ("No se pudo completar la verificación de datos: AbortError NotReadableError Data lost…" y "Atención: Todavía no existe ningún backup en el historial") y del vacío real del historial tras recrearse la base. La causa de fondo es la misma pérdida de archivos de Chromium (ya detectada y avisada por la 1.10.6); esta versión evita que el diagnóstico mienta y que el historial quede vacío un día entero tras la recuperación.

### Por qué no se podían hacer backups (diagnóstico)

- Con la base dañada **ningún backup es posible**: el backup automático escribe en \`auto_backups\` de la misma IndexedDB ilegible, y tanto el automático como la descarga por archivo pasan por \`exportBackup()\`, que lee todas las tablas y lanza. No es un bug del temporizador: hasta que el navegador repare/reabra la base (recarga) o se restaure un archivo previo, no hay nada que la app pueda respaldar.
- Dos mentiras corregidas: (a) con la base rota, \`getBackupHistory()\` tragaba el error y devolvía \`[]\`, con lo que el Diagnóstico informaba "Todavía no existe ningún backup en el historial" cuando en realidad el historial no se pudo **leer**; (b) tras recrearse la DB, \`backup-last-run\` (localStorage) sobrevive al desastre y \`isBackupDue()\` impedía cualquier backup hasta 24 h después, dejando el historial vacío un día entero.

### Correcciones

- **\`getBackupHistory({ relanzar })\`**: el Diagnóstico ahora distingue "sin backups" (warning) de "historial ilegible" (error con explicación y salida: recargar o restaurar desde archivo); la UI conserva el fallback a \`[]\`.
- **\`hayQueEjecutarBackup()\`**: el backup automático corre también cuando el historial está vacío aunque no esté vencido el período — tras recrearse la DB se respalda de inmediato en lugar de esperar 24 h. Respeta la frecuencia "manual" y no reintenta en bucle si la tabla es ilegible.
- **Guía en el error del bloque principal de verificación**: cuando el fallo es de la familia pérdida de almacenamiento, el mensaje agrega "almacenamiento local dañado… recargá la app y, si los datos no vuelven, restaurá desde un archivo de backup descargado antes del fallo".
- **Caso \`sin-huellas\` en \`verificarDatosPostCarga\`**: si la pérdida se detectó en una sesión sin huella previa (p. ej. primer arranque en 1.10.6 ya con la base rota), no hay evidencia con qué comparar y \`init()\` emite un aviso honesto de verificación imposible en lugar del toast engañoso de "volvió a estar disponible".
- **Configuración → Datos**: con pérdida activa, el historial muestra "Historial ilegible: el almacenamiento local está dañado…" en vez de "Todavía no hay backups automáticos".

### Pruebas, build y versionado

- **16 tests nuevos en verde**: \`hayQueEjecutarBackup\` (manual, período vencido/no vencido, historial vacío, storage ilegible), \`getBackupHistory({ relanzar })\`, el informe de integridad (hist vacío real, ilegible por pérdida, ilegible por otra causa y guía del bloque principal), el caso \`sin-huellas\` (storageHealth e \`init()\`) y el mensaje honesto de Configuración.
- Suite completa en verde (133 archivos, 1346 tests) y \`npm run build\` compila sin errores ni warnings.
- **Bump a 1.10.7** en \`src/core/version.js\` (\`APP_VERSION\`), \`package.json\` y la línea de versión del \`package-lock.json\`; CHANGELOG (×3 copias byte-idénticas) y README (×3) actualizados; \`docsContent.js\` regenerado (\`node scripts/build-docs.js\`).

## [1.10.6] - Detección y recuperación de pérdida del almacenamiento local

Corrección de los errores críticos de información reportados en producción (logs del 27/10/2026 sobre la 1.10.2): cuando Chromium pierde los archivos que respaldan IndexedDB (\`AbortError NotReadableError Data lost due to missing file…\`), la app mostraba notas, eventos y casos **vacíos sin ningún aviso** —el usuario creía que sus datos no existían—, la causa raíza quedaba fuera del log (\`metadata {}\`, \`stack ""\`) y las reglas fallidas (\`case-estado-nuevo-create-event\`) eran víctimas de la misma muerte de la base.

### Detección central (una sola clasificación para todos los caminos)

- **Clasificador \`esAlmacenamientoPerdido\`** en \`core/status/storageHealth.js\`: reconoce la familia real de Chromium (incluido el envoltorio de Dexie vía \`inner\`) y **no** confunde aborts de fetch u otros \`AbortError\` ajenos a la base.
- **Hook central en \`reportError\`**: cualquier error que pase por el servicio de errores (cargas, escrituras, reglas, backups, rechazos no manejados) activa el estado global de pérdida de forma síncrona, antes de que \`init()\` evalúe la integridad.
- **Diagnóstico reparado**: el patrón heredado \`reportError({type, message, context: err})\` ahora persiste la causa raíz como \`metadata.cause\` (nombre + mensaje) y usa su stack de respaldo — los próximos reportes dejan de llegar vacíos.
- **Mensajes de carga localizados** (\`Error al cargar los casos/notas/eventos\`): el toast deja de mostrar texto técnico en inglés.

### Aviso honesto y recuperación real

- **\`StorageLossBanner\` (nuevo)**: banner de emergencia fijo arriba en TODAS las vistas (a diferencia de \`SystemStatusBanner\`, que es informativa y vive en el contenido). Dos variantes: (A) "Se perdió el acceso al almacenamiento local" con la aclaración de que las listas pueden no reflejar los datos reales + acciones **Recargar la app**, **Restaurar desde archivo** y descarte por sesión; (B) "Posible pérdida de datos" con los conteos perdidos ("notas: 42 → 0") + **Restaurar desde archivo**, **Descargar lo disponible** y **Entendido, continuar**. Incluye panel de causas y pasos a seguir.
- **Restauración desde archivo en un clic**: el banner lee un backup JSON (\`parseBackupJSON\` → \`importBackup\`) y, si el restore termina bien, confirma la recuperación y actualiza la UI sin recargar; si la base sigue dañada, el error guía a recargar primero.
- **Huella de conteos en \`localStorage\`** (\`app-data-fingerprint\`): al arrancar, si la DB está activa pero tiene MENOS datos que la última sesión (42 notas → 0), se dispara la alarma de pérdida silenciosa — el caso típico de "el navegador recreó la base vacía tras la recarga". Mientras haya una pérdida pendiente, la huella no se reescribe (se preserva la evidencia) y la bandera \`app-storage-lost\` cruza sesiones.
- **Sin falsos positivos**: los borrados legítimos actualizan la huella en el mismo load, un restore re-sincroniza la huella con lo restaurado, el "Borrar todos los datos" marca la recuperación a cero y el primer arranque (sin huella) no alarma nunca.

### Pruebas, build y versionado

- **35 tests nuevos en verde**: clasificador (incl. los falsos positivos), huella y sus guardas, los cuatro casos de la verificación post-carga, \`reportError\` como hook central con \`metadata.cause\`, \`init()\` del store (alarma sin pisar la evidencia, registro de pérdida, recuperación) y el banner (las dos variantes, descarte, restauración exitosa y fallida, descarga).
- Suite completa en verde (132 archivos, 1330 tests) y \`npm run build\` compila sin errores ni warnings.
- **Bump a 1.10.6** en \`src/core/version.js\` (\`APP_VERSION\`), \`package.json\` y la línea de versión del \`package-lock.json\`; CHANGELOG (×3 copias byte-idénticas) y README (×3) actualizados; \`docsContent.js\` regenerado (\`node scripts/build-docs.js\`).

## [1.10.5] - Configuración centralizada de Liquidaciones

Configuración completa del módulo de Liquidaciones en **Configuración → General → Liquidaciones** (nueva sub-sección con 5 tabs), consumida por Mi Espacio como única fuente de verdad de las reglas económicas. Las liquidaciones cerradas siguen congeladas con su instantánea histórica: los cambios de tarifas o mínimos no las reescriben.

### Configuración → General → Liquidaciones

- **Nueva sub-sección con 5 tabs**: General (mínimo de firmas, modalidad, período y validaciones), Tarifas (categorías), Reglas de liquidación (conceptos), Premios (fondo y distribución) e Historial (auditoría con restauración).
- **Mínimo de firmas editable** (default 14): se mantiene la única modalidad implementada — netas < mínimo → importe 0; netas ≥ mínimo → pagan TODAS las netas. Un valor corrupto (negativo o no entero, p. ej. 7.5) cae al default: nunca se redondea en silencio porque cambiaría el umbral de cobro.
- **Tarifas por categoría editables**: alta de categorías desde la UI (nombre + importe; clave interna slug única y estable generada automáticamente), edición de importes y **desactivar sin eliminar** —las desactivadas no se ofrecen en nuevas clasificaciones pero sus tarifas siguen resolviendo para lo ya liquidado—. Valores por defecto provisionales: leve $10.000, grave $20.000, enfermedad profesional $20.000 (independiente, no derivada de leve).
- **Categoría sin tarifa vigente** (p. ej. su clave dejó de existir en la configuración): el concepto queda "pendiente de revisión", el importe total se informa no confiable y el cierre se bloquea —nunca se le asigna un importe arbitrario ni se cuenta como $0 silencioso—.
- **Regla de segundo concepto con interruptor real**: apagado, las marcas manuales existentes dejan de computar con aviso visible; nunca se duplican casos automáticamente.
- **Premios por top configurables**: interruptor de activación, fondo editable (default $100.000), cantidad de puestos, distribución **fija** o **porcentual** con validación estricta (fija: la suma debe cubrir el fondo exacto, salvo el toggle explícito "permitir saldo sin asignar"; porcentual: exactamente 100 % con la misma excepción). Cambiar la modalidad convierte los valores existentes a la nueva unidad y solo guarda si el resultado sigue siendo válido.
- **Asignación manual de puestos en Mi Espacio**: cada operador marcado en el top elige su lugar (1..N) con regla anti-duplicado (el puesto ocupado por otro queda "pendiente de reasignación") y el premio se calcula con la distribución vigente, con el saldo sin asignar siempre a la vista. El top sigue siendo declaración manual: la app no tiene ranking automático.
- **Validaciones configurables**: "permitir preparar con advertencias" (apagado = bloquea la preparación hasta resolverlas) y "bloquear cierre sin firmas" (encendido = error impeditivo). Las críticas de integridad (duplicados, categorías y tarifas faltantes) no se pueden desactivar.
- **Historial con auditoría y restauración**: cada cambio guarda fecha, campo, valor anterior y valor nuevo; "Restaurar" reaplica un valor anterior como configuración vigente con confirmación explícita (afecta a cálculos futuros; las liquidaciones cerradas nunca se modifican). La app no tiene usuarios autenticados: el registro no incluye autor inventado, solo fechas reales.

### Integración con Mi Espacio

- **Recálculo automático de liquidaciones en preparación** al montar la sección cuando el snapshot de reglas difiere de la configuración vigente (conserva los ajustes manuales y avisa con toast). Las cerradas conservan su instantánea histórica intacta.
- **Select de categorías dinámico** en el detalle por operador: solo categorías activas (con su importe visible); una categoría desactivada ya usada se muestra aislada con la aclaración "(desactivada)".

### Modelo de datos, compatibilidad y auditoría

- **AppData v12 (aditivo, sin migración destructiva)**: tabla \`liquidacion_config_history\` para la auditoría de configuración, incluida en backup/export/import. La configuración vive en \`config.liquidaciones\` dentro de \`config-art-tracker\` (que ya viajaba en backup): los defaults mergeados hacen que configs anteriores a la 1.10.5 funcionen sin migración, y un import de backup antiguo sin esa clave activa los defaults seguros.
- **Validación de imports**: la configuración de liquidaciones que llega en un backup se valida antes de aplicarla (estructuras corruptas se rechazan con mensajes claros; las categorías desactivadas se importan tal cual con aviso).

### Pruebas, build y versionado

- **39 tests nuevos o ampliados en verde**: configuración (defaults, merge de configs antiguas, validadores de categorías/distribución/premios y roundtrip de backup), motor (segundo concepto apagado, categoría inexistente pendiente de revisión, bloqueo de cierre sin firmas, sugerencia con categoría desactivada), store (puesto del top e historial de auditoría) y UI (alta de categorías con validación real, bloqueo de distribuciones inválidas, historial con restauración, puestos del top persistiendo y auto-recálculo con configuración vigente).
- \`npm run build\` compila sin errores ni warnings.
- **Bump a 1.10.5** en \`src/core/version.js\` (\`APP_VERSION\`), \`package.json\` y la línea de versión del \`package-lock.json\`; CHANGELOG (×3 copias byte-idénticas) y README (×3) actualizados; \`docsContent.js\` regenerado (\`node scripts/build-docs.js\`).

## [1.10.4] - Módulo de Liquidaciones en Mi Espacio

Nuevo módulo en Mi Espacio para liquidar por firmas y registrar la participación manual en el top. El cálculo es determinista (motor puro, testeable sin UI), las tarifas viven centralizadas (provisionales, listas para conectarlas a Configuración en la 1.10.5) y el cierre congela una instantánea histórica que no se recalcula.

### Liquidación por firmas

- **Nueva sub-sección "Liquidaciones" en Mi Espacio**: selector de período (mes) + fecha de cierre, resumen del período (firmas registradas, bajas, netas, habilitados/no habilitados e importe total liquidable), tabla por estudio con búsqueda y orden por columna, y detalle por operador en modal (resumen del mínimo, desglose por concepto con importe unitario y subtotal, bajas contabilizadas y total final).
- **Mínimo de 14 firmas netas como requisito de habilitación, no como deducción**: \`firmasNetas = firmasTotales − bajas\`; si netas < 14 el importe liquidable es 0 y el detalle explica por qué; si netas ≥ 14 se pagan TODAS las netas (las primeras 14 no se descuentan).
- **Tarifas iniciales centralizadas y marcadas como provisionales** en \`liquidacionReglas.js\` (leve $10.000, grave $20.000, enfermedad profesional $20.000): ningún importe vive hardcodeado en componentes y \`getReglas(config)\` queda lista para que la 1.10.5 las exponga en Configuración → General → Liquidaciones.
- **Clasificación por concepto, no por caso**: cada concepto liquidable conserva referencia al caso, su categoría, tarifa aplicada, cantidad y subtotal. Un caso puede generar DOS conceptos (p. ej. lesión laboral y accidente de tránsito) únicamente con marca manual "2.º": nunca se duplican importes automáticamente.
- **Período y corte**: la fecha de la firma sigue la convención canónica de la app (último reporte del caso; si no hay reportes, \`fechaFirma\`); nada posterior a la fecha de cierre entra al cálculo.
- **Bajas automáticas y manuales**: automáticas = casos del período cuyo estado actual es "Baja" (firma anulada); manuales = registro por caso con motivo. La validación anti-duplicado impide el doble descuento (baja manual repetida o sobre baja automática).
- **Validación previa al cierre**: período definido, fecha de cierre válida, sin conceptos ni bajas duplicados, categorías identificadas y tarifas disponibles. Si hay datos incompletos el importe total se informa como no confiable y el cierre queda bloqueado: nunca se presenta una liquidación definitiva incorrecta.

### Premios por top

- **Toggle manual "Está en el top" por (período, estudio)**: es una declaración manual — la app NO verifica el ranking real, NO asigna puestos y NO calcula premios individuales. El estado persiste exclusivamente del período elegido (no se pierde al navegar o recargar y no se copia al cambiar de período) y el panel muestra el fondo total ($100.000) y los puestos premiados (3) como valores provisionales.

### Modelo de datos y persistencia

- **AppData v11 (aditivo, sin migración destructiva)** con dos tablas nuevas: \`liquidaciones\` (un documento por período con cabecera, snapshot de reglas, ajustes manuales, operadores con sus conceptos y totales; estado de preparación —recalculable— o cerrada —instantánea congelada—) y \`liquidacion_top\` (participación manual por período y estudio). Ambas quedan incluidas en backup/export/import; los backups antiguos, que no traen estas secciones, se restauran sin novedad (la ausencia preserva lo local).
- **Separación de responsabilidades**: reglas económicas (\`liquidacionReglas.js\`), motor de cálculo puro (\`liquidacionEngine.js\`), persistencia (\`liquidacionesStore.js\`) e interfaz (\`OperatorLiquidaciones.jsx\` + \`LiquidacionDetalleModal.jsx\`).

### Limitaciones de los datos disponibles (documentadas, no inferidas)

- La app es **mono-operador** (perfil único en Mi Espacio): los casos no tienen campo de operador, por lo que la agrupación de firmas usa \`estudioJuridico\` —unidad real del modelo, ya analizada en el Dashboard— con fila "Sin estudio" para los casos sin asignar.
- La categoría económica (leve/grave/enfermedad profesional) **no existe como campo del caso**: se clasifica a mano por concepto, con una pre-sugerencia visible y editable desde \`tipoIngreso\` cuando es inequívoca ("Enfermedad Profesional"). Mientras haya conceptos sin clasificar, el importe total se informa incompleto y el cierre está bloqueado.
- No hay ranking automático de top (es una declaración manual) ni usuario autenticado: el cierre registra únicamente timestamps, sin autor inventado.

### Pruebas y build

- **26 tests nuevos en verde**: motor (Pruebas 1-8, 13 y 14: mínimo de habilitación con sus cuatro ejemplos, subtotales por categoría, doble concepto identificado, ausencia de duplicados artificiales, datos incompletos y bajas/conceptos duplicados), store (Pruebas 9-12: cierre que conserva importes originales ante cambios posteriores de tarifas, top persistente por período, períodos independientes y recuperación tras recarga) e integración de UI (preparar la liquidación desde la vista y toggle del top persistiendo en Dexie).
- \`npm run build\` compila sin errores ni warnings.

### Versionado y documentación

- **Bump a 1.10.4** en \`src/core/version.js\` (\`APP_VERSION\`), \`package.json\` y la línea de versión del \`package-lock.json\`.
- CHANGELOG (×3 copias byte-idénticas) y README actualizados; \`docsContent.js\` regenerado (\`node scripts/build-docs.js\`).

## [1.10.3] - Modales de evento rediseñados y cita con horario real

Dos entregas en una: el fix de un bug de flujo (la cita de un caso nuevo nacía a las 09:00 ignorando el paste) y el rediseño completo de los formularios de evento de la app.

### Cita de un caso nuevo (fix del horario 09:00)

- **El evento de la cita ahora nace con el horario del paste, no con 09:00 hardcodeado**. Eran dos bugs encadenados: (1) \`parseCita\` no entendía el formato real del sistema cliente — "19/10 (12:30 a 13:00) - Yoel Libay" lleva el guión entre fecha y horario opcional y un sufijo tras el rango, ambos rechazados antes —, así que \`syncCitaEvent\` no creaba el evento de cita; (2) la regla \`case-estado-nuevo-create-event\` del motor creaba SIEMPRE un evento a \`T09:00:00\` ignorando el campo CITA. Ahora el parser acepta esos formatos (el rango "HH:MM a HH:MM" sigue obligatorio y el sufijo solo con guión) y la regla usa la fecha resuelta y el rango de la cita (con hora de fin); 09:00 queda solo como fallback (caso sin cita, cita inválida o fecha no resoluble como 31/02).
- **Sin eventos duplicados**: en \`guardarCaso\`, \`syncCitaEvent\` corre antes que las reglas; si el caso ya tiene su evento de cita, la regla no crea un segundo evento (antes, con una cita válida, convivían el evento real y uno fantasma a las 09:00). El evento de campo no se taggea \`regla-cita' a propósito: la decisión 1.10.1 mantiene \`completarCitasDeCaso\` lejos de los eventos del sistema de citas por campo.

### Rediseño de los modales de evento

- **Fix del nombre repetido en "Vincular casos"**: \`EventModal\` mostraba los casos vinculados dos veces (chips propios clicables + chips del \`CaseLinker\`). Ahora el \`CaseLinker\` es la única lista y sus chips ganaron la acción "abrir caso" (nueva prop opcional \`onOpenCase\`, compatible con su uso en el Bloc de Notas) además de "quitar".
- **\`EventModal\` por secciones con preview en vivo**: el form dejó de ser un bloque apilado sin jerarquía; se agrupa en tarjetas **Cuándo / Detalles / Clasificación / Vinculaciones**, y el subheader del modal muestra el evento resumiéndose en tiempo real: título (o "Sin título"), fecha corta · horario, etiqueta relativa ("Hoy" / "Mañana" / "En N días"), prioridad y estado.
- **Estado en chips de color**: el select nativo de estado pasó a chips segmentados con \`aria-pressed\` (Pendiente ámbar, Confirmado azul, Completado verde, Cancelado gris), igual que la prioridad.
- **Hora fin auto-calculada**: mover la hora inicio arrastra la fin conservando la duración; editar la fin a mano desactiva el arrastre. La duración calculada se muestra en la tarjeta. Vale también en el \`InlineEventForm\` y en la tarjeta de reprogramación del \`ReporteRapidoModal\`.
- **\`CaseLinker\` mejorado**: el dropdown abre también vacío (muestra los primeros casos, antes solo aparecía al escribir), se navega con ↑/↓ + Enter con resaltado, muestra el estado del caso en los resultados, tiene estado vacío amigable y sus botones ahora llevan \`type="button"\` (dentro del form del modal, un click disparaba el submit).
- **\`InlineEventForm\` sin repetición**: el nombre del caso vive solo en el chip del header (antes se repetía en el placeholder del título) y la descripción pasó a textarea.
- **\`ReporteRapidoModal\`**: la tarjeta "Nueva cita de reprogramación" muestra el resumen en vivo de la nueva cita.
- **Vista del calendario bien distribuida y sin barras dobles**: el contenedor usaba altura fija con un \`overflow-auto\` interno, de modo que cuando el contenido no cabía convivían la barra interna y la de la página. Ahora la vista **mide su espacio en runtime** (viewport menos el top real del contenedor —header y padding del main, leídos con \`getBoundingClientRect\`— y el padding inferior): si el contenido entra, llena exactamente la pantalla sin ninguna barra y las filas se estiran (filas iguales en la vista mes, celdas fantasma antes del día 1 pintadas como celda normal, vista semana en 7 columnas); si excede — viewport muy bajo o filtros abiertos — el contenedor crece con el contenido y el scroll lo aporta una sola vez la página.
- **Una sola barra de scroll por superficie (modales y vistas)**: los modales de caso (\`VerCasoModal\`, \`CasoEditModal\`) y de reporte (\`ReporteRapidoModal\`) adoptan el patrón de \`Modal.jsx\`/EventModal — card con tope de viewport y \`flex-col\`, header y footer fijos (\`flex-shrink-0\`) y el único scroll en el body. Antes podían convivir la barra del overlay y la del cuerpo, y el cuerpo quedaba cortado a \`60vh\`/\`75vh\`/\`80vh\` dejando la card sin aprovechar (en \`ReporteRapidoModal\` el overlay además no tenía \`overflow\`: en pantallas bajas la card se salía de la pantalla). Las listas internas (comentarios, reportes del caso, historiales) y los paneles de dashboard/estadísticas/diagnóstico/disponibilidad perdieron sus \`max-h\` propios: el contenido se extiende verticalmente y lo baja el scroll de su superficie — nunca dos barras una sobre otra.
- **Errores reactivos**: al tocar un campo con error se limpia su mensaje; la validación al guardar se mantiene con \`role="alert"\`/\`aria-live="polite"\` intactos.
- Helpers nuevos en \`dateUtils\`: \`fechaCortaLabel\`, \`diasDesdeHoy\` y \`fechaRelativaLabel\` (parseo por partes para no caer en el desfase UTC de las fechas solo-día).

### Pruebas y build

- **Suite: 123 archivos y 1230 tests en verde**; \`npm run build\` compila sin errores ni warnings.
- Tests nuevos: \`EventModal.test.jsx\` (6: nombre del caso único, abrir/quitar caso, arrastre de hora fin, fin manual sin arrastre, chips de estado con \`aria-pressed\` y validación de título) + tests del fix de citas en \`citaParser.test.js\` (formato del paste con/sin guión y con sufijo) y en \`rulesEngine.test.js\` (horario de la cita, no duplicar evento existente y fallback 09:00).

### Versionado y documentación

- **Bump a 1.10.3** en \`src/core/version.js\` (\`APP_VERSION\`), \`package.json\` y las 2 líneas de versión del \`package-lock.json\` (\`@types/serve-index\` sigue en 1.9.4 por casualidad); \`PROJECT_CONTEXT.md\` actualizado en sus 2 referencias.
- README con la nueva sección 1.10.3 en "Características principales" (×3 copias byte-idénticas); \`docsContent.js\` regenerado (\`node scripts/build-docs.js\`).

## [1.10.2] - Lector Markdown de la Documentación y README al día

Release menor de documentación y UX de la ayuda: la pestaña Documentación de la app mostraba los archivos \`.md\` como texto plano (títulos \`#\` y negrita \`**\` literales) y ahora los renderiza como un visor de Markdown real; el README vuelve a reflejar las versiones recientes.

### Documentación en la app (Ayuda → Sistema → Documentación)

- **Lector Markdown propio** (\`src/components/ayuda/Markdown.jsx\`): antes el README y el CHANGELOG se mostraban dentro de un \`<pre>\` monoespaciado, así que toda la sintaxis markdown se veía literal — el doble asterisco de la negrita incluido. Ahora se interpretan títulos \`#\` hasta \`######\`, **negrita**, *itálica* (\`*\` o \`_\`), \`***ambas***\`, ~~tachado~~, \`código inline\` con backticks, listas no ordenadas y ordenadas con sub-niveles por indentación, bloques con fence \`\`\` (contenido literal: \`#\` y \`*\` dentro no se interpretan), tablas \`| encabezado |\`, citas \`>\`, reglas horizontales \`---\`, enlaces \`[texto](url)\` (con \`rel="noopener noreferrer"\`) y escapes con \`\\\`.
- **Implementación sin dependencias nuevas**: parser propio que devuelve React elements (nunca \`dangerouslySetInnerHTML\`, por lo que el contenido no puede inyectar HTML); los marcadores sin cerrar quedan como texto (no inventa énfasis) y los colores usan los tokens \`var(--color-*)\` del tema vigente.
- **Aplicado en los dos flujos del panel**: la pestaña Documentación (README.md / CHANGELOG.md) y el fallback de secciones \`doc_*\`.

### README (×3 copias byte-idénticas)

- **"Características principales" al día**: terminaba en 1.8.4; se agregan los resúmenes de **1.10.1** (estados personalizados con migración, borrado seguro con deshacer, filtros del calendario con chip contador, form de plantillas unificado), **1.10.0** (reglas automáticas, notificaciones del navegador, metas de firmas/historial) y **1.9.x** (Speechs Interactivos, sistema de pills/tabs, filtro rápido en header). Versión de portada actualizada a 1.10.2.

### Versionado y documentación

- **Bump a 1.10.2** en \`src/core/version.js\` (\`APP_VERSION\`), \`package.json\` y las 2 líneas de versión del \`package-lock.json\` (\`@types/serve-index\` sigue en 1.9.4 por casualidad); \`PROJECT_CONTEXT.md\` verificado en 1.10.2 en sus 2 referencias.
- \`docsContent.js\` regenerado (\`node scripts/build-docs.js\`) con el README nuevo.

### Pruebas y build

- **Suite: 122 archivos y 1222 tests en verde**; \`npm run build\` compila sin errores ni warnings.
- Tests nuevos: \`Markdown.test.jsx\` (9: títulos, negrita/itálica, código, listas con sub-nivel, bloques literales, tablas, citas/enlaces, escape y marcadores sin cerrar) y +1 en \`HelpPanel.test.jsx\` (la pestaña Documentación renderiza el README con \`<strong>\`/\`<h1>\` y sin \`**\` literal).

## [1.10.1] - Correcciones de integridad de datos, accesibilidad y deuda técnica

Versión de correcciones derivada de una auditoría interna completa del código (96 hallazgos). No agrega funciones nuevas: repara lo que podía corromper datos, romper accesibilidad o dejar trabajo perdido, alinea métricas que mostraban números incompatibles en la misma pantalla y hace una limpieza de código/dependencias muertas. Detalle por área:

### Persistencia y borrado de datos (P0)

- **"Borrar todos los datos" ahora borra de verdad todo** (\`App.eliminarTodosLosDatos\`): antes dejaba 8 supervivientes (\`templates\`, \`saved_reports\`, \`migration_snapshots\`, log de errores de \`AppDiagnostics\` y claves de \`localStorage\` como \`app-typography-preset\`, \`app.auto-backups-normalized\`, \`app.sh.*\` y \`seg-art:*\`). El usuario creía haber limpiado todo y quedaban copias. Ahora se limpian las 3 tablas \`appDB\` restantes, el log de errores y los prefijos/claves faltantes.
- **Borrado con cascade** (\`borrarCasosConCascade\`): eliminar un caso —simple o masivo por mes— ahora limpia también \`case_history\` y las referencias \`relatedCaseIds\` de notas y eventos. Antes el borrado directo (\`casesDB.cases.bulkDelete\`) dejaba eventos huérfanos e históricos vacíos.
- **Deshacer restaura el historial**: el snapshot de \`pushUndo\` ahora guarda las filas de \`case_history\` y las referencias de notas/eventos; al deshacer un borrado se restauran (antes el caso volvía pero su línea de tiempo quedaba vacía, perdiendo trazabilidad).
- **Borrado masivo por mes con undo** (\`Configuración\`): el borrado por meses pasó a usar el mismo cascade + undo que el borrado simple, en lugar de un \`bulkDelete\` suelto sin historial ni deshacer.
- **Lecturas con defaults (D08)**: \`storageManager.get()\` ahora fusiona los valores por defecto con lo guardado (mismo patrón de 2 niveles que \`mergeConfigWithDefaults\`); antes una clave nueva o un registro parcial devolvía campos faltantes y la UI tenía que poner \`||\` defensivos uno por uno.

### Búsqueda y navegación

- **Atajos PWA en arranque frío (RUN-01)**: los accesos \`#dashboard\`, \`#kanban\`, etc. no abrían nada al iniciar porque la vista persistida pisaba la del hash. Ahora, si la URL trae un hash de vista válido, gana el hash (solo afecta a la vista; el resto de los filtros se restaura igual). Con test de regresión (\`FiltersContext.RUN01.test.jsx\`).
- **Búsqueda global con campos reales (S11/S11b)**: el buscador matcheaba contra campos inexistentes (\`.nombre\` en lugar de \`.estudio\`); los subtítulos ahora muestran conteos reales por categoría.
- **Búsqueda del header cableada (X01/N18)**: el \`searchQuery\` del contexto estaba muerto (no lo escribía nadie) y obligaba a repintar todas las vistas en cada tecla. La búsqueda real vive en el header de \`App\` y viaja por props a Reportes (snapshots) y Dashboard (limpiar).
- **Debounce de búsqueda (X04)**: la consulta del header se debouncea (300 ms) para no recorrer el historial completo en cada tecla.

### Métricas alineadas (no unificadas)

- **Tasa de cierre consistente (M21)**: "tasa de cierre" = (firmas + perdidos) / total, igual en ambos motores.
- **Normalización de fechas (M23/M25/M26)**: \`ActivityChart\` y el conteo de firmas por mes normalizan fechas (incluye legadas \`DD/MM/YYYY\`) y usan \`fechaFirmaDe\` en lugar de restar "Baja" del total.
- **Un solo helper de "activo" (M22)**, \`esActivo\`, compartido en lugar de comparadores duplicados.
- **Rendimiento (X02/X03)**: métricas memorizadas (\`useMemo\`) con dependencias correctas.

### Accesibilidad y UI

- **Escape con pila global (N17)**: antes un solo Escape cerraba **todas** las capas a la vez (rompía el apilamiento de modales). Ahora solo se cierra la capa superior (LIFO), con test (\`useDialogA11y.test.jsx\`).
- **Escape unificado en Configuración (X10)**: los 3 diálogos con vista previa (importar reporte, útiles y no conformidades) tenían su propio \`useEffect\` de Escape; pasan a la pila global de \`useDialogA11y\`, igual que el resto de los modales.
- **Ver caso en portal (N01)**: \`VerCasoModal\` se monta en \`document.body\` vía portal; antes vivía dentro del subárbol de Dashboard y un \`filter\`/\`transform\` del ancestro rompía su \`position:fixed\` y el bloqueo de scroll.
- **Contraste del acento en tema claro (X07)**: el accent pasa a \`#2563EB\` (light) / \`#6B7280\` (mono) para cumplir ratio AA (2.5:1 → 4.5:1), con overrides de texto blanco donde correspondía.
- **Targets táctiles (X11)**: \`p-1\` → \`p-1.5\` en Plantillas/Speechs/Mapeo (20→24 px).
- **Semántica de pestañas (X08/X09)**: \`ViewTabs\` expone \`role="tablist"\`/\`tab\` con \`aria-selected\` y \`aria-label\` accesible también bajo 480 px (donde la etiqueta visible se oculta).
- **Landmark principal y skip-link (X13)**: el contenido se marca como \`role="main"\` con id y se agrega skip-link "Saltar al contenido principal".
- **Toasts y sonido respetan la config (T01/T18)**: los avisos pasan por \`notificationManager\` y el gate de sonido se unifica (default sin sonido).

### Configuración

- **Volumen de notificaciones (C01)**: nuevo slider en Configuración → Notificaciones (default 0.5, antes inaccesible).
- **Omitir alertas bajas (C02)**: nuevo toggle en Configuración (default apagado, antes sin UI ni default).
- **Reglas de atención con estados reales (D03)**: \`attentionRules\` filtraba por estados hardcodeados (\`Activo\`, \`En proceso\`, \`Contacto\`) que no existen en el catálogo, por lo que esas reglas **nunca** se disparaban (código muerto). Ahora usan los estados reales del catálogo. *La limitación D02/D13/D14 (renombrar un estado no propagaba a casos, color, filtros, PDF ni metas) se resuelve en esta misma versión en «Estados de caso personalizados»; quedan literales fijos en reglas y validaciones, listados ahí.*

### Higiene de código y dependencias

- **Código muerto eliminado (F12)**: 11 archivos sin importadores y ~38 símbolos exportados sin uso.
- **6 dependencias sin uso retiradas**: \`@dnd-kit/core\`, \`@dnd-kit/sortable\`, \`@dnd-kit/utilities\`, \`@tiptap/pm\`, \`@tiptap/suggestion\`, \`es-abstract\`.
- **Poda del historial (F11)**: \`case_history\` ahora limita los eventos conservados por caso (antes crecía sin tope y lo leían \`GlobalSearch\` y el export CSV completo).
- **R02**: restos de concatenación de estilos pasados a \`color-mix\`/clases consistentes.

### Reportes

- **"Reportes guardados" vuelve a la UI (R01)**: el CRUD completo de reportes guardados existía desde la 1.7.10 (guardar la vista actual con nombre, aplicarla, renombrar, duplicar, eliminar y exportar el CSV filtrado) pero ningún componente lo renderizaba — la feature era completa e inalcanzable. La vista Reportes ahora muestra la barra con esos controles, con confirmación para eliminar y selección visible del reporte aplicado.

### Correcciones de UX y motor de reglas (amend)

- **Cita automática taggeada y auto-completada**: la regla \`case-estado-nuevo-create-event\` ahora taggea el evento creado con \`'regla-cita'\`; al agregar un reporte a un caso existente, \`completarCitasDeCaso\` marca como \`completed\` los eventos pendientes/confirmados de ese caso (idempotente). Antes la cita quedaba pendiente aunque ya hubiera reporte cargado.
- **Plantillas tipo reporte con estado opcional**: \`TEMPLATE_FIELDS_BY_TYPE\` acepta \`'estado'\` opcional en reportes; el formulario ofrece un select de estado (vacío = sin cambio) y \`ReporteRapidoModal\` lo aplica al seleccionar la plantilla.
- **Plantillas: rediseño mayor de la vista**: badges de tipo y activo, contador "Mostrando N de M", empty state con CTA "Crear la primera plantilla", modal de vista previa con variables resueltas antes de editar, y botón de editar por fila/card.
- **Día de hoy más visible (DayFilter)**: el día de hoy se marca con un borde de 2px en el color de acento cuando no está activo (antes solo punto+negrita, fácil de pasar por alto).
- **Exportar CSV: sidebar al modo FilterModal de verdad**: Aseguradora, Estudio Jurídico y Localidad pasan a \`MultiSelect\` multi-valor (antes \`<select>\` single y texto libre: no se podían exportar dos aseguradoras a la vez); los chips de estado seleccionados usan el estilo Pill legible —fondo tintado + texto del color del estado— en lugar de fondo sólido con texto blanco (ilegible en estados claros como "Lo piensa") y van en grilla de 2 columnas con tamaño aumentado (antes flex-wrap con huecos vacíos y saltos irregulares entre filas); cuerpo en 1 columna (antes grillas de 2 columnas que desbordaban el panel angosto), ayuda bajo el tipo de export y pie con \`flex-wrap\` para paneles angostos.
- **Formulario de plantillas mejorado (crear y editar)**: selector de tipo por chips con icono y color propio (antes un \`<select>\` sin identidad, deshabilitado sin explicación al editar); header con badge de tipo; vista previa siempre visible por defecto y sticky en desktop (antes oculta tras un toggle, la columna derecha quedaba vacía); guardia de cambios sin guardar (\`ConfirmDialog\` al cancelar); labels visibles en todos los campos (\`TextInput\`/\`TextArea\` ignoraban la prop \`label\` y solo se veían placeholders) y \`ref\` cableado para que la inserción de variables en la posición del cursor funcione (antes \`inputRef\` no estaba conectado y siempre se insertaba al final).
- **Notificaciones con título vacío**: alertsSystem emite eventos con \`title: ''\` y el texto en \`message\`; antes la campana y el Centro renderizaban un título vacío con el punto de no leído suelto. Ahora el título solo se pinta si existe y el punto va inline con el mensaje.
- **\`ignorarLowPriority\` ya no silencia el Centro**: el toggle ahora solo suprime toast y sonido (\`shouldShowToast\`/\`shouldPlaySound\`); antes filtraba \`shouldNotify\` y la notificación ni siquiera se registraba en el Centro, contradiciendo el texto de la UI. También se dejó de emitir \`CASE_UPDATED\` sin cambios reales (guardar sin editar ya no genera toast + entrada + sonido).

### Estados de caso personalizados: ahora se aplican de verdad (revisión sobre D02/D13/D14)

El selector de estados de Configuración dejaba crear, renombrar y eliminar estados, pero la app seguía leyendo el catálogo fijo de \`constants.js\` en decenas de puntos: los cambios no se reflejaban en las pill, los filtros, la fecha de firma ni el PDF. Ahora \`getEstados(config)\` es la fuente única y los cambios de catálogo migran los datos existentes (decisión del usuario: "Sí, migrar con confirmación").

- **Catálogo único con defaults sanos**: \`getEstados(config)\` respeta \`config.estadosDeleted\` y solo regenera la lista por defecto si nadie borró nada; \`Pill\` lee los estados desde la config del store (la prop \`estados\` queda como override) y \`getEstadoColor\` cae al catálogo por defecto cuando el estado no tiene color propio (antes \`undefined\` y la pill perdía estilo).
- **Renombrar migra todo, con confirmación**: \`ConfirmDialog\` informa "Se actualizarán N casos de «X» a «Y», además del estado por defecto, las categorías, el color y los filtros guardados" (y aclara cuando no hay casos). Al confirmar se migran: casos en Dexie, \`config.estadosDeleted\`, \`estadoDefault\`, las categorías de métricas (se crean desde los defaults si faltan), el color del tema (\`themeManager.renameEstadoColor\`, mapa re-clavado + variables CSS persistidas) y los filtros guardados —filtro global y filtros rápidos— vía los eventos \`app:estado-renombrado\` y \`app:estado-eliminado\` que escucha \`FiltersContext\`.
- **Eliminar no rompe datos**: si hay casos con ese estado se bloquea con error; si no, el estado se archiva en \`estadosDeleted\` y se limpia de las categorías.
- **Restaurar estados por defecto** repone \`ESTADOS\` **y** limpia \`estadosDeleted\` (los eliminados vuelven a aparecer).
- **Crear** valida nombre único (auto "Nuevo estado 2…") y lo inscribe en las categorías de contacto, para que cuente como activo en métricas.
- **Firma, confeti y PDF sin literal "Firmo"**: fecha de firma, celebración de firma y "firmados" del PDF usan \`esFirmaEstado(cats, estado)\` con \`config.metrics.categorias.success\` (sincronizado al cargar la config); \`exportarPDF\` acepta las categorías del filtro vigente.
- **Limitaciones que siguen por nombre fijo** (el diálogo de renombrado lo advierte; no se migran): \`pendingStates\`/\`activeStates\` de \`attentionRules\`, la regla de cita automática (\`Cita virtual\`/\`Cita presencial\` en \`rulesEngine\`), validaciones de reporte rápido (\`Sin reporte\`, \`Reprogramado\`), \`ESTADOS_SIN_SEGUIMIENTO\` de \`caseHistory\` (\`Firmo\`, \`No le interesa\`, \`No viable\`, \`Baja\`), el confeti de \`Pendiente\` en \`App\` y los textos de tours, glosario y FAQ. Si se usan estados propios, revisar esas secciones.

### Botones con estado de carga y exportación CSV

- **\`Btn\` en loading estable**: mientras \`loading\` está activo el botón queda \`disabled\` con \`aria-busy\`, muestra su propio spinner (\`btn-spinner\`) y oculta el contenido original con \`btn-loading-label\` (nuevas clases en \`globals.css\`); antes el icono se desplazaba, el texto se duplicaba y el estado de carga no se distinguía en el resto de los botones de la app.
- **"Exportar CSV" en dos filas**: el pie del modal separa el resumen de registros (\`FilterCounter\`, con \`pb-2.5\` por defecto para no pegarse al botón) de las acciones, que van en su propia fila (antes un solo renglón que se desordenaba en paneles angostos).

### Rediseño visual: Calendario y Notas (mejoras chicas)

Decisión del usuario: "Visual + mejoras chicas" — tokens y \`color-mix\`, toolbar, chips, empty states, línea de hora actual, confirmación de restaurar versión y código muerto, sin funciones nuevas mayores.

- **Calendario**: prioridades con los tokens del tema y \`color-mix\` en lugar de hex/alfa sueltos, hover real en celdas, fines de semana tintados, chips compactos (8 px), \`EmptyState\` "Sin eventos para este día", línea de la hora actual que se actualiza cada 60 s, leyenda como \`role="group"\` con \`aria-label\`; toolbar con \`Btn variant="ghost"\` y \`aria-label\` "Anterior"/"Siguiente"; se eliminó código muerto (\`resolveEventColor\`, \`DIAS_SEMANA_CORTO\`, \`isSameDay\`, \`operatorSettings\`).
- **Notas**: restaurar una versión ahora pide confirmación con \`ConfirmDialog\` ("Se reemplazarán el título y el contenido actuales por los de esta versión") y desaparece la función huérfana que quedaba sin cablear; editor vacío con \`EmptyState\` y CTA "Crear primera nota"; orden con el \`Select\` común (\`aria-label="Ordenar notas"\`); "Guardar cambios" con \`Btn\` (variante \`accent\` cuando hay cambios pendientes); historial de versiones animado y cada versión como botón enfocable.

### Filtros del Calendario: compactos y plegables (amend)

- **Los filtros se ocultan por defecto** (decisión del usuario: "compacta, sin saltos ni superposiciones, no siempre visible"): \`CalendarView\` guarda \`filtersOpen\` (default apagado) y renderiza el panel solo al pedirlo. La toolbar estrena el chip **"Filtros (N)"** (icono \`Filter\`, contador de filtros activos con \`aria-expanded\` y \`aria-controls="cal-filtros-panel"\`, sin \`aria-label\` para que el nombre accesible anuncie el contador) entre Disponibilidad y "Nuevo evento".
- **Panel sin cabecera "FILTROS"** y con semántica accesible: \`FilterBar\` acepta props extra y se marca como \`role="group"\` con \`aria-label="Filtros del calendario"\`; los grupos pasan a ancho base 118 px y los \`MultiSelect\` usan la nueva prop \`minWidth\` (default 150, comportamiento del resto de la app intacto) para que la fila no salte ni se superponga en paneles angostos.
- **"Limpiar filtros" pasa a icon-only** (\`RotateCcw\` con \`ariaLabel\`/\`title\`), como el resto de las acciones de la toolbar.

### Notas: sidebar y acciones a caja de herramientas (amend)

- **Sidebar en 2 filas**: fila 1 con el contador "Notas (N)" y el botón "Nueva"; fila 2 con el \`Select\` de orden (\`aria-label="Ordenar notas"\`, ancho completo — antes quedaba apretado junto al título). El input de título pasa a \`flex-1 min-w-0\` para no empujar los botones.
- **Acciones con \`Btn\` y nombre accesible**: "Historial de versiones" (\`aria-pressed\`), "Crear evento desde nota", "Agregar tag", "Eliminar nota" (en la lista) y "Nueva nota" (en la búsqueda) — antes eran botones sueltos cortados o sin aria-label.
- **Chips de casos vinculados truncados** (\`max-w-[180px]\` con \`truncate\`, antes desbordaban) y metadata en \`flex-wrap\` (antes una sola línea que se cortaba); fecha de metadatos en formato corto \`dd/mm/aaaa hh:mm\`; historial de versiones con bordes redondeados y título/fecha truncados.

### Plantillas: crear y editar con la misma interfaz (amend)

Decisión del usuario: las vistas "Nueva plantilla" y "Editar plantilla" deben ser idénticas en consistencia visual y de funciones (en especial la asignación de estado de caso, que es la misma en ambos modos al ser el mismo form).

- **Mismo \`PlantillaForm\` en ambos modos, sin bifurcaciones**: los chips de tipo están **activos también al editar** (antes: badge estático + candado "El tipo no se puede cambiar al editar" — se elimina, junto con su hint); el label "Tipo" usa \`FieldLabel\` como el resto de los campos (el de crear era uppercase 10 px, distinto al del resto del form) y la descripción del tipo se muestra en ambos modos. Al cambiar de tipo se conserva el contenido cargado (las claves de otros tipos quedan guardadas y se ignoran hasta que se vuelven a necesitar).
- Las únicas diferencias que quedan entre modos son el título ("Nueva plantilla" / "Editar plantilla") y el texto del botón de envío ("Crear plantilla" / "Guardar cambios").

### Documentación

- **README (×3) y PROJECT_CONTEXT actualizados** de 1.8.8 a 1.10.1 (R10).

### Pruebas y build

- **Suite: 121 archivos y 1212 tests en verde**; \`npm run build\` compila sin errores ni warnings (el \`prebuild\` regenera \`docsContent.js\`).
- Tests nuevos de regresión: RUN-01 (hash en arranque), Escape apilado, paridad de métricas y búsqueda de historial/estudio.
- De esta revisión: \`useAppStore.addToast.test.js\` (5: el fallback respeta \`ignorarLowPriority\`), \`Btn.test.jsx\` (4), \`CsvExportModal.test.jsx\` (21, pie en dos filas), \`catalogosEstados.test.js\` (4), \`themeManager.test.js\` (3), \`FiltersContext.eventos.test.jsx\` (3), \`fechaFirmaSuccess.test.js\` (5), \`Pill.test.jsx\` (3), \`NotesView.test.jsx\` (5) y \`ConfiguracionView.test.jsx\` +5 (renombre con migración verificada en Dexie).
- Del amend final: \`CalendarToolbar.test.jsx\` +1 (chip "Filtros (N)" con contador accesible), \`CalendarFilters.test.jsx\` (panel como \`role="group"\` "Filtros del calendario"), \`MultiSelect.test.jsx\` (prop \`minWidth\`) y \`PlantillaForm.test.jsx\` (chips de tipo activos al editar, sin candado).

## [1.10.0] - Reglas automáticas, navegador y metas del Resumen

Versión de funciones nuevas: el motor de reglas pasa a estar cableado de verdad con los cambios de estado de casos y con una UI amable para crear reglas propias desde Configuración; las alertas dejan de repetirse cada minuto (dedup de 10 min); notificaciones del navegador (escritorio), opcionales y solo para prioridad alta con la pestaña oculta; nuevo widget "Meta de firmas" en el tab Resumen; nuevo "Historial de metas (30 días hábiles)" en el tab Rendimiento; el filtro "Solo de hoy" queda como marcador discreto del día de HOY en el filtro de Día (arriba de la Pipeline Bar); y una pasada de auditoría interna reparó el patrón de color inválido \`var(--token)NN\` en toda la app (verificado en Chrome) más varios fallos silenciosos/crashes de Configuración.

### Reglas automáticas cableadas al guardado de casos

- **\`runCaseRules\` en los 4 puntos de transición** (\`App.jsx\`): alta de caso, edición con cambio de estado, cambiarEstado y reporte rápido. Fire-and-forget: un error de regla nunca frena el guardado.
- **\`context.prev\` en las condiciones**: las condiciones-función reciben el caso anterior además de la entidad. Fix de la regla de citas: \`case-estado-nuevo-create-event\` comparaba contra \`entity._prevEstado\`, un campo que nadie escribía, y se disparaba en **cada revisión** de un caso que ya estaba en Cita; ahora solo crea el evento al **entrar** en Cita virtual/presencial (altas sin prev también cuentan).
- **Dedup de toasts (10 min por clave)** en \`alertsSystem\`: \`checkUpcomingEvents\`, \`checkIncompleteData\` y \`checkRepeatedErrors\` sonaban en cada tick de 60 s; ahora cada condición suena una sola vez por ventana y vuelve a sonar si cambia (p. ej. la cantidad de casos incompletos). Las alertas de reglas se deduplican por regla + entidad.
- **\`runRules\` dejó de ser un import muerto** en \`alertsSystem\` (se importaba sin usarse).

### Configuración → Notificaciones → Reglas automáticas (sección rediseñada en revisión)

- **Dos bloques separados** (pedido del usuario: "separar Reglas Automáticas y volverla más interactiva/menos técnica"): **"Reglas automáticas"** —la lista con sus interruptores y el botón **"+ Nueva regla"**— y **"Crear una regla"** —el form, que solo se abre al pedirlo (antes estaba siempre a la vista, mezclado con la lista)—.
- **Lista en lenguaje llano**: las del motor muestran su descripción ("Alertar si un caso no tiene telefono") y las propias la frase construida + \`Aviso: "mensaje"\`, con punto de severidad, badge "Propia" y toggle por regla (persistido en \`config.rulesEnabled\`; una regla apagada no se evalúa). La lista es motor ∪ \`config.rulesCustom\`: una regla recién creada/borrada se refleja al instante, sin esperar al effect de sincronización de \`App.jsx\`.
- **Form como frase, sin campos técnicos**: "Cuando [campo] [condición] [valor] → Mostrar el aviso: [mensaje]". **No hay campo de nombre** (lo más técnico del form original): el nombre interno único se autogenera (\`propia-1\`, \`propia-2\`…). La severidad se elige con **chips con color** (Info / Aviso / Error, antes un \`Select\`) y hay **vista previa en vivo** ("Así se va a ver") del aviso tal como se mostrará.
- **Validación en criollo**: "Falta el valor a comparar." / "Falta el mensaje de la alerta." (antes: "Falta el nombre de la regla."). "Cancelar" cierra el form sin tocar la config.
- **Reglas propias declarativas**: campo, operador (igual/distinto/contiene/empieza con/es mayor que/es menor que/vacío), valor, mensaje (con placeholders del caso) y severidad. Se guardan en \`config.rulesCustom\`; \`App.jsx\` las sincroniza con el motor en memoria (baja de custom huérfanas, re-registro y toggles). Se pueden eliminar desde la lista.
- Las reglas propias se evalúan al crear o cambiar el estado de un caso; \`gt\`/\`lt\` comparan números.

### Notificaciones del navegador (escritorio)

- **Nuevo toggle "Navegador (escritorio)"** en Configuración → Notificaciones, **default OFF**; el permiso de \`Notification\` solo se pide al activarlo desde Configuración (nunca automáticamente al arrancar) y si se deniega el toggle no persiste.
- **\`_browserNotify\` con gates acumulativos**: opción activa + permiso \`granted\` + prioridad \`high\`/\`critical\` + pestaña **oculta** (si está visible ya están los toasts y el Centro). \`tag\` estable evita apilamiento y el click enfoca la pestaña.

### Filtro "Solo de hoy" discreto en el filtro de Día (revisión sobre el chip del header)

- **Marcador de HOY en \`DayFilter\`** (tira de días arriba de la Pipeline Bar): cuando el mes mostrado es el actual, el día de hoy se resalta con un estilo **propio** —punto debajo del número + negrita + título accesible \`Día N (hoy) — clic para ver solo los casos de hoy\`—, distinto al de los días seleccionados (fondo tintado + borde accent). El clic es el toggle de día habitual y ahí queda el filtro "Solo de hoy" (hoy queda marcado con \`aria-pressed\`). Si hoy no tiene casos en el mes no se muestra ningún marcador (mismo contrato de "solo días con casos" de 1.9.6).
- **Se quitó el chip "Solo de hoy" del header** (decisión del usuario en revisión de 1.10.0: resultó muy llamatorio). Desaparecieron el estado \`soloHoy\`, su capa AND en \`casosFiltradosPorMes\` y su reset en "Limpiar todo". A diferencia del chip (efímero, solo sesión), el marcador vive en \`selectedDays\` y **se persiste en \`app-filters\`** como cualquier filtro de día; se quita con "Todos" del filtro de Día o al cambiar de mes.
- \`FilterChip\` sigue propagando props extra al \`<button>\` (p. ej. \`data-tour\` para tours); el ejemplo del test quedó genérico tras quitar el chip.

### Meta de firmas (tab Resumen)

- **Nuevo widget "Meta de firmas"**: progreso de **hoy** (\`daily.firmas\`) y del **mes en curso** (\`monthly.signed\`), con la misma fuente de verdad que Mi Espacio (\`userOperatorGoals\` + \`subscribeOperatorGoals\` para refrescar en la misma pestaña) y fechas en hora local (\`hoyISO\`, fix 1.9.7). Si la meta está deshabilitada informa "Meta deshabilitada — activarla en Mi Espacio → Metas".
- Toggle en Configuración → Widgets (\`widgetMetaFirmas\`).

### Historial de metas: 30 días hábiles (tab Rendimiento)

- **Nuevo widget "Historial de metas (30 días)"**: serie diaria de la **meta vigente** (primera habilitada: casos → reportes → firmas) con KPIs (días hábiles, días cumplidos, % de cumplimiento y promedio) y periodo rotulado "Meta vigente".
- **100% derivado** (\`getGoalsHistory\` en \`operatorMetrics\`): sin estado nuevo en localStorage. Días no laborables, vacaciones, feriados e inasistencias quedan **fuera del conjunto y no penalizan el %** (se informan como "excluidos"); respeta \`workingDays\` del operador y aplica la meta vigente a toda la ventana.
- Toggle en Configuración → Widgets (\`widgetHistorialMetas\`).

### Ayuda y guías

- **Guías (\`GuideView\`, manual cap. 1–16)**: cap. 4 con la nueva sección "Búsqueda y filtros del header" (marcador de **Solo de hoy** en el filtro de Día) y los widgets nuevos en Resumen/Rendimiento; cap. 7 con **Meta de firmas** (Resumen) e **Historial de metas (30 días hábiles)** (Rendimiento); cap. 8 con el canal **Navegador (escritorio)** y la sección **Reglas automáticas** (los dos bloques, frase y chips + dedup de 10 min).
- **Panel de Ayuda (Ctrl+H)**: acordeones Dashboard (las 2 pestañas con los widgets nuevos), Notificaciones (canal del navegador, los dos bloques de reglas automáticas y "sin repetirse"), Configuración → Notificaciones (canales y reglas) y Tablero/Tabla (marcador de "Solo de hoy" en el filtro de Día).

### Auditoría interna: errores y estilos rotos (H1–H6)

- **Color inválido \`var(--token)NN\` reparado en 166 apariciones de 66 archivos (H1)**: \`var()\` no concatena tokens — \`var(--color-accent)22\` deja la declaración vacía (fondo \`rgba(0,0,0,0)\` y \`border\` descartado, verificado en Chrome). Se reescribió todo con \`color-mix(in srgb, var(--token) NN%, transparent)\` conservando la alfa (0d→5.1%, 11→6.7%, 22→13.3%, 33→20%, 44→26.7%, 55→33.3%, 66→40%): literales, templates \`\${base}NN\`, concatenaciones \`base + "NN"\` y la forma con fallback \`var(--x, #hex)NN\` (Pill de estados —presente en toda la app— y badge de CitasWidget), más el chip de severidad del form de reglas y el badge "Propia". Los hex literales (\`#3b82f622\`) sí aceptan sufijo y no se tocaron. **Antecedente**: la entrada de 1.7.x que "corregía" \`var(--color-accent11)\` → \`var(--color-accent)11\` seguía dejando el fondo vacío; se cierra con este release. La convención queda documentada como comentario ancla en \`globals.css\` (cerca de los tokens).
- **Reglas numéricas sin NaN (H2)**: \`agregarRegla\` validaba el vacío pero no la numéricidad — \`Number("abc")\` → \`NaN\` se persistía y la regla \`gt\`/\`lt\` nunca matcheaba (falla silenciosa). Ahora informa "Ingresá un número válido." y guarda un \`Number\` finito (acepta coma decimal, se normaliza a punto).
- **Guards ante \`rulesCustom\` corrupto (H3)**: entradas \`null\` (config editada a mano o storage viejo) crasheaban el \`find\`/\`filter\` de la sección de reglas (panel de Configuración completo) y el \`some\` del sync en \`App.jsx\` (abortaba toda la sincronización dentro de su \`try/catch\`).
- **Copy y accesibilidad (H4/H5)**: guía "Solo de hoy" — "hace clic en el" → "hace clic sobre ese dia"; el \`aria-label\` del interruptor de reglas y el \`title\` del botón de eliminar usan la frase legible (descripción del motor o "Cuando …") en vez del name slug interno (\`case-sin-telefono-alert\`).
- **\`reportError\` con el error real (H6)**: \`notificationManager\` pasaba un objeto literal \`type/message\` y perdía el stack; ahora \`reportError(err, { context: "browserNotification" })\`.

### Tests

- De la auditoría: \`ConfiguracionView.test.jsx\` +2 — regla \`gt\` con valor no numérico muestra el error y no persiste \`NaN\` (y \`10,5\` → \`10.5\`), y \`rulesCustom: [null]\` no rompe la sección (helper \`VistaConfig\` con \`initialCfg\`).
- Nuevos: \`rulesEngine.test.js\` (5: contexto \`prev\`, transición de citas, conditions declarativas, toggles y copia en \`getRules\`), \`alertsSystem.test.js\` (4: ventana de dedup de 10 min y \`runCaseRules\` → toast con dedup por entidad), \`notificationManager.browser.test.js\` (5: gates de \`_browserNotify\` y \`requestBrowserPermission\`), \`MetaFirmasWidget.test.jsx\` (3), \`HistorialMetas30.test.jsx\` (2), \`FilterChip.test.jsx\` (4: propagación \`data-tour\`, \`aria-pressed\`, click y disabled) y \`guideData.test.js\` (2: estructura del manual y cobertura de 1.10.0).
- De la revisión: \`ConfiguracionView.test.jsx\` +4 (bloques separados con el form a demanda, creación con nombre autogenerado y frase en la lista, validación sin tocar config, interruptor → \`rulesEnabled\`), \`MonthDayFilterBar.test.jsx\` +2 (marcador de HOY con \`data-tour="dia-hoy"\` en el mes actual / ausente en otro mes; \`renderBar\` parametriza \`mesesDisponibles\`), \`guideData.test.js\` +1 aserción (\`filtro de Dia\`) y el ejemplo de \`FilterChip.test.jsx\` quedó genérico (\`chip-demo\`).
- Ampliados: \`operatorMetrics.test.js\` (+6 de \`getGoalsHistory\`: métrica nula, prioridad casos→reportes→firmas, ventana hábil cronológica, vacación excluida sin penalizar, cálculo por día y \`workingDays\` personalizados), \`dashboardConfig.test.js\` (17 widgets) y \`HelpPanel.test.jsx\` (+1: cobertura de las guías de 1.10.0).
- **Suite: 1056 tests en verde (101 archivos); \`npm run build\` compila sin errores.** Nota ajena a 1.10.0: \`caseHistory.test.js\` es intermitente si dos llamadas a \`recordCaseChanges\` caen en el mismo milisegundo de \`nowISO()\` (verificado en verde aislado y en la corrida completa).
- Bump a **1.10.0** en \`version.js\`, \`package.json\`, \`package-lock.json\`; CHANGELOG unificado byte-idéntico en \`CHANGELOG.md\`, \`src/docs/CHANGELOG.md\` y \`public/docs/CHANGELOG.md\`.

## [1.9.7] - Fechas consistentes en hora local y limpieza de código

Versión menor de correcciones: el "hoy" de la app se calculaba con \`toISOString()\` (UTC), por lo que en Argentina (UTC-3) entre las 21:00 y medianoche el "hoy" ya era el día siguiente (Mi Espacio mostraba 0 avance de meta); varias comparaciones no entendían fechas legadas \`DD/MM/YYYY\` (listas vacías y cierres en 0 con datos migrados); el Dashboard no se enteraba de cambios de perfil/disponibilidad en la misma pestaña; se resuelve la nota conocida de 1.9.6 (claves \`conversaciones_*\` huérfanas) y se elimina código sin uso.

### Fechas: "hoy" en hora local y fechas legadas normalizadas

- **Filtro "Solo de hoy" reparado**: \`config.busquedaFiltro = "hoy"\` comparaba \`c.fecha.slice(0,10)\` con la fecha en UTC de \`toISOString()\`. Dos bugs: una fecha legada \`DD/MM/YYYY\` **nunca coincidía** (la lista quedaba vacía) y desde las 21:00 locales "hoy" era mañana. La lógica se extrajo a \`aplicarBusquedaFiltro()\` en \`filtrarQuickFilter.js\` (lógica pura testeable, mismo criterio que \`aplicarQuickFilter\`), con \`normalizeDate\` (acepta ISO y DD/MM) + \`hoyISO()\`.
- **Barrido "hoy" UTC → hora local (15 sitios de cálculo)**: \`OperatorView\` (metas, ritmo, sugerencias, recordatorios de Mi Espacio — *el más visible: de 21:00 a medianoche la meta diaria se contaba para el día siguiente*), \`GoalsSection\`, \`AvailabilityList\`/\`AvailabilityStatus\`, \`PdfExportModal\`, \`MiDiaView\`, \`AlertsPanel\`, \`ProximasAcciones\`, \`useAnalytics\`, \`metricsEngine\`, \`rulesEngine\`, \`analyticsEngine\` (días hábiles transcurridos), \`ProductivityWidget\`, \`VerCasoModal\` (próximo seguimiento) y los defaults de fecha de \`EventModal\`, \`InlineEventForm\` y \`ReporteRapidoModal\`. Se conservan en UTC los nombres de archivo de descarga (sin impacto funcional).
- **Logro de Objetivos: casos legados en la meta mensual**: el filtro de mes partía \`c.fecha.split("-")\` en crudo; una fecha \`DD/MM/YYYY\` daba \`year = NaN\` y el caso se excluía del mes → la meta mensual del Dashboard se sub-contaba. Ahora usa \`normalizeDate\`.
- **Cierre de jornada con datos migrados en 0**: \`getDayClosureData\` (Mi Espacio) comparaba \`createdAt\` y \`reporteHistory.fecha\` con \`slice(0,10)\` crudo contra \`todayISO\`; con fechas legadas los "casos trabajados" y "firmas de hoy" del cierre quedaban en 0. Ahora normaliza con \`normalizeDate\` (acepta ISO, datetime ISO y DD/MM).

### Misma pestaña: el Dashboard refresca perfil y disponibilidad

- **Nuevo canal \`subscribeOperatorData\`** en \`operatorStore\`: notifican \`saveOperatorProfile\`, \`saveOperatorAvailability\` y \`saveOperatorSettings\` (además del canal de metas de 1.9.6). El Dashboard se suscribe y recalcula \`operatorData\` → días efectivos, disponibilidad y analítica se actualizan al instante al editarlos en Mi Espacio (antes: solo al recargar la pestaña).

### Nota conocida de 1.9.6 resuelta: claves \`conversaciones_*\` huérfanas

- **Limpieza automática one-time** (\`limpiarConversacionesHuerfanas\` en \`conversaciones.js\`): al arrancar, y recién con la config ya cargada de storage (\`configLoaded\`), se eliminan las claves \`conversaciones_*\` de categorías que ya no existen en \`config.conversacionesCategorias\` (el problema al importar backups viejos, que antes solo se iban con "Borrar todos los datos"). Idempotente; las claves de categorías vigentes (defaults y propias) no se tocan.

### Limpieza de código sin uso

- **10 archivos eliminados** (verificados sin imports en todo \`src\`): \`DashboardStats\`, \`MetricsConfigPanel\`, \`ReporteGuardadoBar\`, \`OrdenamientoSelector\`, \`Breadcrumbs\`, \`ColorPickerCaso\`, \`Stepper\`, \`FilterLabel\` (export también quitado del barrel \`filters\`), \`context/CalendarContext.jsx\` y \`hooks/useCalendar.js\` — los dos últimos eran sistemas legados de eventos **no montados** en la app.
- **\`calendarService\`**: se eliminaron \`createEventWithNotification\` y su \`scheduleReminder\` (timers \`setTimeout\` en memoria **sin llamadores**); el recordatorio real de la app es \`checkUpcomingEvents\` (polling cada 60 s con flag \`_notified\` persistido, que sobrevive recargas).
- **\`SystemStatusBanner\`**: export \`StoragePersistedIndicator\` sin uso.
- README ×3 actualizado (árbol de directorios sin \`CalendarContext\`/\`useCalendar\`).

### Tests

- Nuevos: \`dateUtils.test.js\` (4: contrato local de \`hoyISO\`/\`toLocalDateStr\` en extremos de medianoche), \`operatorStore.test.js\` (6: canales \`subscribeOperatorData\` vs \`subscribeOperatorGoals\`, alta/baja y multi-suscriptor), \`attentionRules.test.js\` (5: cierre de jornada con fechas legadas DD/MM, datetime ISO y de otros días) y \`LogroObjetivos.test.jsx\` (3: caso legado en la meta mensual, exclusiones y estado vacío).
- Ampliados: \`filtrarQuickFilter.test.js\` (+6: \`aplicarBusquedaFiltro\` con hoy ISO/legado/otro día, activos y pendientes) y \`conversaciones.test.js\` (+3: limpieza de huérfanas, defaults y idempotencia).
- **Suite: 1017 tests en verde (94 archivos); \`npm run build\` compila sin errores.**
- Bump a **1.9.7** en \`version.js\`, \`package.json\`, \`package-lock.json\`; CHANGELOG unificado byte-idéntico en \`CHANGELOG.md\`, \`src/docs/CHANGELOG.md\` y \`public/docs/CHANGELOG.md\`.

## [1.9.6] - Categorías y variables configurables en Conversación Sugerida

Conversión de "Conversación Sugerida" en una herramienta configurable: ahora se pueden crear, renombrar y eliminar categorías (pestañas) y variables con llaves como \`{HORARIO}\`, todo desde Configuración, además de funciones nuevas de uso diario (copiar la secuencia completa, reordenar y duplicar mensajes, buscar y contar caracteres). Todo determinístico y local, sin servicios externos.

### Configuración → General → Conversación Sugerida (sección nueva)

- **Categorías editables**: alta, renombrado (migra los mensajes guardados a la clave nueva, sin pisar claves existentes) y baja con confirmación que advierte y **borra también sus mensajes**; "Restaurar por defecto" repone las 4 originales sin tocar los datos guardados.
- **Variables con llaves configurables**: cada \`{NOMBRE_VARIABLE}\` tiene un valor fijo (ej: \`{HORARIO}\` = "de 9 a 18"), con validación de nombre (mayúsculas, espacios a \`_\`, dígitos permitidos, sin duplicados) y valores que se guardan a medida que se tipean.
- **\`{OPERADOR}\` es reservada**: no se puede editar ni borrar; sigue tomando el valor del campo Operador.
- Las categorías y variables viven en \`config\` (\`conversacionesCategorias\` / \`conversacionesVariables\`): viajan en los backups de configuración y se resetean con Restaurar de Configuración; las claves \`conversaciones_*\` y el formato \`string[]\` de los mensajes no cambian (compatibilidad total con backups, restore y reset existentes).

### En la vista de Conversación Sugerida

- **Resolución completa al copiar**: antes solo se reemplazaba \`{OPERADOR}\`; ahora se reemplazan todas las variables configuradas. \`{NOMBRE}\` y \`{HORARIO}\` de las plantillas originales **ya no se copian literales sin aviso**: la vista previa resalta en verde cada variable resuelta y en rojo ondulado las que faltan, con el aviso "Hay variables sin valor configurado" (se copian tal cual, decisión sin sorpresas).
- **Chips "Insertar:"**: fila de botones con cada variable que pega la llave en el cursor del textarea de alta.
- **Copiar secuencia completa**: un botón copia todos los mensajes de la categoría con las variables resueltas, separados por línea en blanco.
- **Reordenar (↑/↓) y duplicar** mensajes en cada fila; **buscar** dentro de la categoría (filtra la vista, no toca lo guardado); **contador de caracteres** en el textarea de alta y en cada mensaje.
- **Categorías nuevas arrancan vacías** (antes heredaban las 3 plantillas genéricas ajenas); **"Restaurar originales" solo aparece en las 4 categorías originales** (antes restauraba plantillas ajenas sobre una categoría nueva); si la categoría activa desaparece desde Configuración, la vista cae a la primera disponible.
- **Badge dinámico**: la pestaña "Conversación Sugerida" de Útiles cuenta las categorías configuradas (antes solo las 4 hardcodeadas).

### Configuración → Datos (fix visual de botones)

- **Labels de confirmación fijos**: los botones de doble clic ya no cambian su texto ("Restaurar"→"Confirmar", "Eliminar notas"→"Confirmar", "Eliminar todos los datos"→"ULTIMA CONFIRMACION"). Ese cambio de ancho movía a los botones vecinos de la misma fila; ahora el texto es constante y el estado de confirmación se comunica con el icono \`AlertTriangle\` + tooltip \`title\`.
- **Leyendas de confirmación fuera de la fila**: los avisos "Haz clic…" ya no aparecen dentro del \`flex\` de botones (en Notas y Calendario quedaban literalmente *entre* "Eliminar notas" y "Eliminar eventos" y lo empujaban); ahora viven en su propia línea debajo, sin desplazar nada al aparecer. En el historial de backups la columna de botones pasó a columna vertical (fila de botones + leyenda debajo).
- **Unificación de componentes**: "Importar" de Gestión de Útiles dejó de ser un \`<label>\` crudo (borde 1px, sin \`min-height\`, estado por \`opacity\` en vez de \`disabled\`) y pasó a \`BtnOutline size="sm"\` con input oculto por ref (mismo patrón que "Restaurar backup", reutilizando el ref \`configFileInputRef\` que estaba declarado sin uso); "Seleccionar todos" y "Limpiar selección" dejaron de ser \`<button>\` crudos (\`px-2 py-1\`) y también pasaron a \`BtnOutline sm\`. Toda la sección queda con una sola altura de botón (\`.btn-sm\`, borde 1.5px) en lugar de las 3 anteriores.
- **Respuesta visual en la 2da confirmación**: todos los botones de doble clic de la sección arrancan **outline** y al armar la confirmación pasan a **solid** (fondo con color), además de icono \`AlertTriangle\` y tooltip \`title\`. Antes el estado casi no se notaba: los outline solo cambiaban de icono y los que ya eran sólidos no cambiaban en absoluto.

### Estadísticas · filtro por día: no más días sin casos

- **\`MonthDayFilterBar\` ya no renderiza días sin casos**: antes agregaba al selector los días no disponibles de Mi Espacio (feriados, vacaciones, ausencias y días libres); al seleccionarlos la lista quedaba vacía porque no había casos en esas fechas. Ahora solo se muestran los días con casos reales, según el contrato de \`DayFilter\` ("solo muestra los días que tienen casos").
- **Filtro por día normalizado**: el filtrado en \`App.jsx\` partía \`c.fecha\` a mano (\`split('-')\`), por lo que una fecha legada \`DD/MM/YYYY\` no coincidía con el día elegido y el día se renderizaba sin resultados. Ahora usa \`normalizeDate\`, igual que el selector de días.

### Metas unificadas: Dashboard ↔ Mi Espacio

- **Fuente canónica única (\`userOperatorGoals\`)**: "Guardar Meta" de Configuración escribía solo \`userProductivitySettings.caseTarget\` y \`userGoals.dailyTarget\` sin tocar las metas de Mi Espacio; ahora \`setDailyTarget\` escribe vía \`saveOperatorGoals\` (que además espeja las claves legacy) y se eliminó la llamada duplicada que se hacía en cada guardado.
- **Meta de reportes unificada**: el widget del Dashboard calculaba sola la meta de reportes ("día hábil anterior", con numerador distinto) mientras Mi Espacio usa la meta editable \`daily.reports\` con \`countReportsOnDay\`; ahora ambos muestran los mismos números, y si la meta está deshabilitada la barra queda en 0 (antes marcaba 100% "completada"). La leyenda del widget y la ayuda de Configuración se actualizaron: la meta de reportes ya no es automática.
- **Se eliminó el override con fecha de \`userGoals.dailyTarget\`** en \`getGoalsState\` (un snapshot del día pisaba el valor vigente); ese registro ahora solo aporta los contadores de micro-analítica.
- **Refresco en la misma pestaña**: nuevo \`subscribeOperatorGoals\` en \`operatorStore\`; \`saveOperatorGoals\` notifica a los suscriptores y Dashboard (memoizado con \`[]\` + \`React.memo\`), ProductivityWidget, LogroObjetivos, \`useOperatorState\` (Mi Espacio) y Configuración se refrescan al instante (el evento \`storage\` solo llega desde otra pestaña).
- **Migración respeta el apagado de la meta**: \`migrateLegacyGoals\` ya no fuerza \`enabled: true\` en cada lectura, por lo que desactivar la meta diaria de casos en Mi Espacio ahora persiste.
- **Fix "casos undefined/5"**: la tarjeta de Pendientes de Mi Espacio pasaba las metas crudas a \`getPendientesDelDia\`, que espera la forma de progreso con \`current\`; ahora envuelve el progreso con \`getDailyGoalProgress\` y el detalle muestra valores reales.

### Tests

- Nuevo \`src/utils/conversaciones.test.js\` (20 tests): catálogo de categorías, variables, resolución de llaves, storage con fallback por categoría, migración de claves y validaciones.
- Ampliados \`ConversacionesSugeridasView.test.jsx\` (15 tests: copiado con variables resueltas, chips, secuencia, orden, duplicado, búsqueda, categorías nuevas), \`ConfiguracionView.test.jsx\` (+11: +7 de alta/renombrado/baja de categorías con migración y borrado de mensajes, alta de variables con normalización; +4 del fix visual de Datos: label fijo al confirmar sin botón "Confirmar", "Importar" como botón con \`btn-sm\`, \`btn-sm\` en selección de meses, y transición outline→solid al confirmar) y \`UtilesView.test.jsx\` (+1: badge con categorías configuradas).
- Nuevos: \`productivityStore.test.js\` (7 tests: escritura canónica de la meta + espejo de claves legacy + notificación a suscriptores, meta de reportes unificada y sin \`prevDayISO\`, ignorado del snapshot legado, migración que respeta \`enabled\` y espejo en \`saveOperatorGoals\`), \`MonthDayFilterBar.test.jsx\` (2: solo días con casos y ausencia de días no disponibles de Mi Espacio; "Sin casos en el mes") y \`ProductivityWidget.test.jsx\` (1: refresco de la meta por suscripción en la misma pestaña).
- **Suite: 990 tests en verde (90 archivos); \`npm run build\` compila sin errores.**
- Bump a **1.9.6** en \`version.js\`, \`package.json\`, \`package-lock.json\`; CHANGELOG unificado byte-idéntico en \`CHANGELOG.md\`, \`src/docs/CHANGELOG.md\` y \`public/docs/CHANGELOG.md\`.

### Nota conocida

- Importar un backup viejo puede dejar claves \`conversaciones_*\` huérfanas de categorías ya borradas (quedan invisibles); se limpian con "Borrar todos los datos" en Configuración → Datos.

## [1.9.5] - Filtro rápido en el header y backups sin anidamiento

Correcciones de usabilidad y rendimiento: los filtros del dashboard (acciones rápidas, drill de métricas, Pipeline Bar y aseguradoras) pasaron a un único filtro rápido visible y limpiable desde el header, lo que además resolvía un error de render (#31); y los backups dejaron de embeber el historial de backups, que congelaba la UI al abrir Configuración o al cambiar de pestaña.

### Dashboard · un filtro único, visible y consistente

- **Error de render #31 eliminado**: "Acciones rápidas" y el widget de Aseguradoras guardaban un **objeto** en \`dashActiveFilter\` mientras la etiqueta del pill esperaba un string, y React explotaba al renderizar el nodo (\`span > div > div > vr\`). Se quitó \`dashActiveFilter\`/\`setDashActiveFilter\` del store (\`restoreDashboardDefaults\` ya no lo resetea) y el pill "Filtro activo" interno del dashboard.
- **Un solo filtro rápido para todo el dashboard**: acciones rápidas, drill de métricas, Pipeline Bar y drill de aseguradoras escriben sobre el mismo \`quickFilter\`. El chip resultante se muestra en el **header**, junto a los filtros de mes/global (visible en todas las vistas, no solo en el Dashboard) y se quita con clic o con "Limpiar todos los filtros".
- **Los botones de acción ahora se resaltan**: \`activeFilter\` se deriva de \`quickFilter\` (\`quickFilterToAccion\`); antes se comparaba objeto contra id y el resaltado nunca se encendía. Al navegar por el dashboard (drill, pipeline, KPIs) las acciones rápidas reflejan el filtro vigente.
- **Repetir un filtro lo limpia**: volver a clickear "Pendientes"/"Firmas"/etc. con el mismo filtro aplicado lo remite (toggle); antes quedaba aplicado sin forma de apagarlo desde el mismo botón.
- **Grupo \`PENDIENTES\` en \`aplicarQuickFilter\`**: el drill de la métrica "Pendientes" no filtraba nada (categoría de contacto no contemplada); ahora filtra por la categoría \`contact\`.
- **KPI "Casos totales"** limpia el filtro rápido en lugar de dejar un \`quickFilter\` sin efecto; **"Ver actividad"** (InsightsPanel) navega a Mi Espacio en lugar de ir a Tabla sin filtro.
- **\`mesesDisponibles\` en \`useMemo\`** en Configuración: recalculaba los meses disponibles en cada render de la vista.

### Backups · fin del historial anidado (congelamiento)

- **\`auto_backups\` quedó fuera del payload de backup**: un backup ya no incluye el historial de backups. Antes cada snapshot embebía todos los anteriores (crecimiento exponencial, hasta ~63× el peso real con \`MAX_BACKUPS = 6\`) y leer el historial en el hilo principal congelaba la UI al abrir Configuración o al cambiar de pestaña. Restaurar un backup **conserva el historial local** (la sección ausente no se vacía).
- **Normalización one-time** (\`normalizeAutoBackupHistory\`): a los 3 segundos del arranque recorre las filas existentes una por una —cortando el trabajo con \`yieldToUI()\` para no bloquear— y elimina el anidamiento heredado; también vacía \`data.auto_backups\` de los \`migration_snapshots\`. El avance queda marcado en \`localStorage\` (\`app.auto-backups-normalized\`), por lo que corre una sola vez.

### Tests

- Nuevos: \`autoBackup.test.js\` (3 tests: normalización de filas anidadas y de \`migration_snapshots\`, marca de idempotencia e historial limpio) y 9 tests en \`filtrarQuickFilter.test.js\` (grupo \`PENDIENTES\`, \`quickFilterChip\` y conversión acciones rápidas ⇄ \`quickFilter\`).
- El roundtrip de backup ahora verifica que \`auto_backups\` queda **fuera** del payload y que la restauración conserva el historial.
- **Suite: 935 tests en verde (86 archivos); \`npm run build\` compila sin errores.**
- Bump a **1.9.5** en \`version.js\`, \`package.json\`, \`package-lock.json\`; CHANGELOG unificado byte-idéntico en \`CHANGELOG.md\`, \`src/docs/CHANGELOG.md\` y \`public/docs/CHANGELOG.md\`.

## [1.9.4] - Objeciones vía llaves en Speechs, corrección de Condicionales y reorden del modal de caso

Funcionalidad nueva: los Speechs Interactivos ahora pueden insertar las objeciones ya cargadas en el contenido de los pasos mediante llaves \`{OBJECION:id}\`; se corrigió la vista de Condicionales y se reordenó el modal del caso (Herramientas / pie) junto con la Conversación Sugerida multilínea.

### Speechs Interactivos · objeciones vía llaves

- **Llave \`{OBJECION:id}\`**: nuevo resolvedor \`resolveObjeciones.js\`; en modo ejecución la llave se reemplaza por el **título de la objeción arriba y el contenido debajo**. Match por id exacto con fallback por título (insensible a mayúsculas/acentos); llaves desconocidas quedan literales.
- **Chips de inserción en el editor**: bloque "Objeciones — hacé clic para insertar" debajo del contenido del paso; cada chip inserta la llave en la posición del cursor (o al final si no hay foco). Sin objeciones cargadas muestra un mensaje orientativo a Útiles › Objeciones.
- **Advertencias en vivo**: \`advertenciasSpeech\` (con la lista de objeciones opcional) avisa *"La llave {OBJECION:…} no corresponde a ninguna objeción cargada"* sin bloquear la ejecución.
- **\`TextArea\` ahora soporta \`ref\`** (\`forwardRef\` combinado con el autoresize interno, patrón ya usado por \`TextInput\`), necesario para la inserción en cursor. Retrocompatible con todos los usos existentes.
- Cableado de \`objeciones\` desde \`UtilesView\` → \`SpeechsView\` → \`InteractivosView\` → \`SpeechEditor\`/\`SpeechRunner\` con default \`[]\` (sin cambios de schema: la llave viaja como texto en \`contenido\`, por lo que persistencia, backup e IO no cambian).

### Condicionales · correcciones

- **Alta ignoraba lo tipeado (P1)**: el texto escrito en Estudio(s)/Aseguradora(s) sin confirmar con Enter/＋ se descartaba y el guardado fallaba con "Indicá al menos un estudio" aunque estuviera escrito; ahora se combinan chips y texto pendiente, con dedup case/acento-insensible.
- **Edición sin crash ni duplicados (P2-P3)**: validaciones con guards ante datos incompletos (antes \`trim()\` sobre valores no-string podía explotar) y verificación de duplicado estudio+aseguradora contra el resto de filas (antes el guardado de edición no deduplicaba).
- **Copys actualizados (P4)**: placeholder de búsqueda sin "lesión", descripción y JSDoc de la sección sin "condiciones de ingreso y lesión", \`TAB_DESC.condicionales\` acorde al contenido real.
- **Contadores (P5)**: con filtro activo muestra *"N de M registradas"*; \`estudiosUnicos\` ahora incluye también los estudios de las condicionales (simetría con aseguradoras).
- **Tokens de color (P7)**: \`#EF4444\`/\`#F59E0B\` hardcodeados reemplazados por \`var(--color-danger)\`/\`var(--color-warning)\`.
- **Accesibilidad (P8)**: \`aria-label\` con estudio+aseguradora en Editar/Eliminar, \`aria-label\` en los botones ＋ de alta, nombre accesible para la tabla y \`aria-live="polite"\` en el contador.
- **Exportar/Importar JSON (P10)**: nueva toolbar al estilo de Lesiones; exporta \`{type:"appseguimiento-condicionales", version, fecha, condicionales}\` (compatible con la categoría "Condicionales" de la importación de Útiles en Configuración) e importa aceptando array plano o envuelto, con dedup y resumen de omitidos.

### Modal del caso · sección Herramientas y pie

- **Herramientas simplificada**: se quitaron de la sección las listas de **Condicionales** y **Speechs** relacionados; ahora muestra las **Objeciones** vinculadas a la ART/estudio del caso. La sección se renderiza siempre que haya objeciones o acciones disponibles (antes dependía de \`hasContent\`).
- **Notas y Calendario se movieron del pie a Herramientas**: los botones que abrían los formularios inline de nota/evento ahora viven dentro de la sección, justo arriba de los formularios que abren.
- **Botón Cerrar en el pie**: el footer pasó a dos grupos (\`justify-between\`) — Editar / Reporte / Eliminar a la izquierda y **Cerrar** a la derecha, con la misma animación de cierre (\`startClose\`) que la X del header.
- **Tour paso 15 actualizado**: la descripción dejó de mencionar condicionales/speechs y refleja el contenido real de la sección.

### Conversación Sugerida · mensajes multilínea

- El campo **"Nuevo mensaje..."** pasó de input de una sola línea a **\`TextArea\` multilínea**: con **Enter ahora se ingresa un salto de línea** en el mensaje (el alta se confirma con el botón *Agregar*). Se conservan los saltos de línea al guardar, al editar mensajes existentes y al copiar.

### Tests

- Nuevos: \`resolveObjeciones.test.js\` (10 casos), \`SpeechRunner.test.jsx\` (resolución, literal, plano), chips/advertencias en \`InteractivosView.test\`, llaves en \`interactiveSpeechModel.test\`, y 12 tests en \`CondicionalesView.test\` (alta sin Enter, combinación chips+pendiente, validaciones de edición, duplicados, contadores filtrados, a11y, export/import roundtrip e inválido); además \`VerCasoModal.test.jsx\` (sección Herramientas, pie con Cerrar, ausencia de condicionales/speechs) y \`ConversacionesSugeridasView.test.jsx\` (textarea multilínea y saltos de línea).
- **Suite: 923 tests en verde (85 archivos); \`npm run build\` compila sin errores.**
- Bump a **1.9.4** en \`version.js\`, \`package.json\`, \`package-lock.json\`; CHANGELOG unificado byte-idéntico en \`CHANGELOG.md\`, \`src/docs/CHANGELOG.md\` y \`public/docs/CHANGELOG.md\`.
- Test de \`operatorMetrics\` *"meta mensual sin días restantes"* dejó de depender de la fecha real (fallaba el 30/09/2026); ahora prueba el caso con \`todayISO\` posterior al mes de forma determinista.

## [1.9.3] - Auditoría de bugs: header, pills, export con [origen] y robustez de Speechs

Release de correcciones derivadas de la auditoría de Speechs Interactivos y el sistema de pills, sin funcionalidades nuevas.

### Correcciones visuales

- **Breakpoint \`xs\` definido (480px)**: Tailwind no generaba ninguna clase \`xs:*\`, por lo que las etiquetas de las pestañas del header (\`hidden xs:inline\`) estaban ocultas en **todos** los anchos y \`PendientesCard\` dependía solo de \`sm\`. Ahora el texto aparece desde 480px (por debajo, solo ícono).
- **Token \`var(--color-accent11)\` malformado** (faltaba el \`)\`) dejaba fondos transparentes: el chip de categorías de Plantillas, los botones de variables del formulario de plantillas y el selector de plantillas ahora usan \`var(--color-accent)11\`.
- **\`*:focus-visible { border-radius: 4px }\`** achataba las pills redondeadas al navegar con teclado: se quitó la regla (el outline sigue el radio propio del elemento).
- **Hover unificado** en las pills de **Secciones** de Configuración y Ayuda (\`hover:opacity-80\`, igual que sus filas de Grupos).

### Navegación y pills

- **Plantillas**: la fila de filtros crece (\`grow\`) dentro del toolbar; antes era shrink-to-fit y la alineación configurada no tenía efecto visual.
- **AvailabilityTabs** (Disponibilidad del operador) ahora consume \`useJustifyPestanas()\`: era la única fila de tabs que ignoraba la preferencia de alineación.
- **\`DocumentacionView.jsx\` eliminado**: componente muerto (sin import en todo el repo), reemplazado por la sección "Documentación" de Ayuda.

### Datos y exportación

- **\`exportCasesToCSV\` vuelve a escribir el tag \`[origen]\`** en la columna de reportes (\`(fecha) [origen] texto\`): se perdía el origen real del reporte en el round-trip export/import CSV de la UI (el exportador de backup ya lo hacía).
- **Speechs Interactivos**: los mutadores del modelo (\`agregarPaso\`, \`duplicarPaso\`, \`eliminarPaso\`, \`moverOpcion\`, \`agregarOpcion\`, etc.) ya no explotan con \`steps\`/\`opciones\` ausentes (importaciones incompletas); \`crearPaso\`/\`crearOpcion\`/\`crearSpeechInteractivo\` toleran valores no-string (ya no persisten \`"undefined"\`).

### Tests

- Nuevos: robustez del modelo de speechs ante datos incompletos, \`exportCasesToCSV\` con \`[origen]\`, \`justifyContent\` renderizado en Configuración (3 posiciones) y \`derecha\` en Ayuda, fila \`grow\` + alineación de Plantillas, \`AvailabilityTabs\`, \`alineacionPestanas\` en \`validateConfigIntegrity\` y breakpoint \`xs\` en \`tailwind.config\`.
- **Suite: 881 tests en verde (81 archivos); \`npm run build\` compila sin errores.**
- Bump a **1.9.3** en \`version.js\`, \`package.json\`, \`package-lock.json\`; CHANGELOG unificado byte-idéntico en \`CHANGELOG.md\`, \`src/docs/CHANGELOG.md\` y \`public/docs/CHANGELOG.md\`.

### Deuda conocida (auditada, fuera de alcance de 1.9.3)

- Rollback de \`localStorage\` incompleto en restauraciones parciales, \`clearAllState\` sin limpiar \`speechsInteractivos-art-tracker\`, \`validateConfigExport\` sin campo de versión y fórmulas/HTML sin escapar en la importación CSV de UI (solo lectura en pantalla).

---

## [1.9.2] - Sistema global de pills/tabs: alineación de pestañas configurable

Release de navegación: nueva preferencia de apariencia que controla cómo se distribuye el **conjunto** de botones/pills dentro del espacio disponible de la app, aplicada de forma centralizada a todos los sistemas de navegación por pestañas.

### Nueva configuración

- **Configuración → Apariencia → UX/Navegación → "Alineación de pestañas"** con opciones **Izquierda**, **Centro** (predeterminado) y **Derecha**, y la descripción *"Define cómo se distribuyen las pestañas dentro del espacio disponible."*
- La opción afecta solo la distribución horizontal del grupo (CSS \`justify-content\`): **no** cambia \`text-align\` del texto, alineación de iconos, padding interno, tamaños ni ancho individual de las pills.
- Semántica: Izquierda = grupo compacto a la izquierda (\`flex-start\`); **Centro = repartido borde a borde** (\`space-between\`: primera al borde izquierdo, última al derecho, intermedias con espacio flexible); Derecha = grupo compacto a la derecha (\`flex-end\`).
- Persiste en \`config-art-tracker\` (clave \`alineacionPestanas\`, default \`centro\`): viaja en el backup/export-importación de configuración y queda validada por \`ESQUEMA_CONFIG\` en el chequeo de integridad; valores desconocidos caen a \`centro\`.

### Implementación centralizada

- \`UXContext\` expone \`alineacionPestanas\` saneada y el helper \`useJustifyPestanas()\` vive en \`UINav.jsx\`: lo consumen \`NavDock\` y \`SubPills\`, cubriendo **Útiles** (Grupos y Secciones), **Speechs** (Clásicos | Interactivos), **Dashboard**, **Mi Espacio** y **Calendario**.
- Implementaciones equivalentes comparten el mismo helper sin duplicar lógica: la navegación propia de **Configuración** (Grupos y Secciones), la de **Ayuda** (Grupos y Secciones), **Documentación del sistema**, el **header** (tira de vistas) y las filas legacy \`.category-tab\` (**Lesiones**, **Conversaciones Sugeridas**, **Plantillas**).
- El header aplica la misma lógica que el resto de las pestañas: las vistas se distribuyen como una sola tira (sin clusters con fondo propio), con el divisor como tab más; con Centro, cada vista queda repartida borde a borde del espacio disponible.
- Auditoría de alcance: fuera quedan chips de filtros multi-selección (Filtros/CSV/MultiSelect), el tablist de Documentos de Ayuda (grid de tarjetas) y el header de iconos; **Reportes** no tiene pills de navegación. En Calendario las pills comparten fila con botones (caja de ancho contenido → sin efecto visual).

### Resaltado de las pestañas

- En reposo las pestañas mantienen su tipografía original (12px, \`text-xs\`) y su color \`text-muted\`, sin chips ni bordes nuevos: el resaltado es **dinámico por hover** — al pasar el cursor, la pestaña inactiva muestra un chip \`surface2\` y su texto pasa a \`--color-text\`, el mismo patrón que ya usaban las filas \`.category-tab\`. Los estados activos conservan su tratamiento con color de acento.

### Mantenimiento

- Tests: \`UINav\` +6 (alineación: default centro, izquierda, derecha, valor inválido; resaltado: reposo original + hover en NavDock y SubPills), \`ConfiguracionView\` +2 (sección visible con descripción y cambio de opción), \`HelpPanel\` +3 (alineación Grupos/Secciones y hover), nuevo \`tabsAlignLegacy\` (3 filas), \`backupRegression\` +roundtrip de \`alineacionPestanas\` y smoke con aserción de la tira del header (alineación y tipografía). Suite completa **863/863**.
- Docs: README (×3), tour de Configuración y Guía de Usuario (Temas y Personalización).
- Bump a **1.9.2** en \`version.js\`, \`package.json\` y \`package-lock.json\`.

---

## [1.9.1] - Editor completo, duplicación e importación/exportación de Speechs Interactivos

Release de madurez del módulo de Speechs Interactivos (1.9.0): editor con árbol de flujo, reordenar y duplicar, borrado con resolución de referencias, advertencias no bloqueantes y exportación/importación en JSON versionado con estrategias por speech. Además se corrige la importación de configuración con categorías por defecto.

### Editor y flujo

- **Árbol de flujo** (\`FlowTree\`): pasa la lista plana a una jerarquía visual pasos → opciones → destino (conector en L), con badge **INICIO**, iconos de error/advertencia, sección "Sin conexión" para pasos no alcanzables, clic en una opción que navega al destino y flechas **↑↓** (Subir/Bajar paso) para reordenar. Sin INICIO válido, todos los pasos quedan en la lista principal.
- **Nombre y descripción editables** en el encabezado del editor.
- **Advertencias no bloqueantes**: los pasos huérfanos (no alcanzables desde el INICIO) se listan en un bloque amarillo sin impedir Iniciar ni Ejecutar.
- **Eliminar paso con resolución de referencias**: diálogo que lista qué opciones de otros pasos apuntan al paso y exige elegir el nuevo destino (o deshabilita Eliminar cuando hay referencias y no se elige).
- **Reordenar y duplicar**: flechas ↑↓ en pasos y en opciones, duplicar paso y duplicar opción, y "+ Crear nuevo paso…" desde una fila de opción para crear y conectar en un paso.

### Duplicación de speechs

- Botón **Duplicar speech interactivo** en la tarjeta: copia con IDs nuevos, remapea \`startStepId\` y destinos preservando referencias, nombre con sufijo " (copia)" y versión 1.

### Exportar / Importar

- **Exportar** con modal y checklist de speechs (Seleccionar todos / Quitar todos y conteo) a \`speechs_interactivos_<fecha>.json\` con envelope \`{tipo, version, speechs}\`.
- **Importar** con parser de errores claros (JSON inválido, tipo desconocido, versión no soportada, vacío), previsualización por fila con chips **Nuevo / ID duplicado / Inválido**, migración v0 → v1 y validación de estructura (los huérfanos solo advierten).
- **Conflictos por speech** resueltos con estrategia **Copia / Reemplazar / Omitir** (default Omitir), con \`ConfirmDialog\` si alguna fila queda en Reemplazar; toast con agregados/reemplazados/omitidos.

### Correcciones

- **Importación de configuración (categorías)**: \`importConfigFromJSON\` trata ausente o true como ON, igual que la UI. Antes, un mapa \`{}\` o parcial devolvía "No hay categorías seleccionadas para importar" u omitía categorías en silencio; ahora solo el \`false\` explícito excluye.
- El preview de importación de Útiles muestra las categorías realmente importables ("N de M") e Importar queda deshabilitado si quedan 0.

### Mantenimiento

- Tests nuevos/ampliados: \`interactiveSpeechModel\` (21), \`speechsInteractivosIO\` (6), \`InteractivosView\` (24) y \`backupRegression\` (+4).
- Docs actualizados: Acerca de Vistas (HelpPanel), tour de Útiles, glosario ("Speech interactivo"), FAQ, Guía de Usuario, descripción de la pestaña Speechs y README (×3).
- Bump a **1.9.1** en \`version.js\`, \`package.json\` y \`package-lock.json\`.

---

## [1.9.0] - Speechs Interactivos: recorridos por pasos con edición y ejecución

Nuevo módulo dentro de Útiles → Speechs: pestañas internas **Clásicos | Interactivos** con speechs "interactivos" — recorridos de pasos con opciones que conectan entre sí, determinísticos y 100% locales (sin IA). Persisten con el sistema de storage existente y quedan incluidos en el backup/import de Útiles.

### Speechs interactivos

- Nueva pestaña **Interactivos** dentro de Speechs (\`SubPills\` con aria-label "Secciones de Speechs"); la rama clásica queda intacta. App pasa \`speechsInteractivos\` (nueva clave \`speechs-interactivos-art-tracker\`) por UtilesView → SpeechsView.
- Lista con búsqueda por nombre/descripción, contador, tarjetas con badge de errores (\`N errores\`), metadatos (cantidad de pasos y última modificación) y acciones **Ejecutar / Editar / Eliminar** (con \`ConfirmDialog\`). "Nuevo Speech Interactivo" abre un modal con nombre* y descripción y lleva directo al editor.
- **Editor** en dos columnas: a la izquierda la lista de pasos (badge **INICIO** y aviso de pasos con opciones rotas); a la derecha título, contenido, **Marcar como INICIO**, duplicar/eliminar paso y filas de opción \`[texto][destino][✕]\` con "Agregar opción". Se edita en vivo (persistencia con debounce de 500 ms del \`useStorage\`), sin pasos intermedios de Guardar.
- **Validación visible**: errores puntuales (paso inicial ausente, IDs duplicados, opciones sin texto o sin destino, destinos inexistentes, nombre vacío) listados siempre en el editor; **Iniciar Speech** y **Ejecutar** quedan deshabilitados hasta corregirlos.
- **Modo ejecución** en modal solo lectura (\`SpeechRunner\`): \`PASO n / total\` con badge INICIO, título y contenido, opciones como botones grandes apilados, y botones **Atrás** / **Reiniciar** / **Cerrar**; el historial vive en estado local y un paso sin opciones se muestra como **Fin del recorro**.
- Las variables de contenido (\`(NOMBRE)\`, \`(LOCALIDAD)\`, \`(ESTUDIO)\`, \`(DÍA/HORARIO)\`, \`(NOMBRE DEL TRABAJADOR)\`) siguen siendo placeholders: el runner las muestra tal cual.

### Persistencia y backups

- Clave \`speechs-interactivos-art-tracker\` en \`STORAGE_KEYS\`/\`CONFIG_KEYS\`: se exporta/importa con Útiles JSON (nueva categoría "Speechs interactivos"), entra al \`beforeunload\`, a "Eliminar útiles" y al borrado total de datos (sufijo \`-art-tracker\`).
- Configuración muestra el conteo de "Speechs interactivos" junto al de Speechs clásicos.

### Mantenimiento

- Tests nuevos: \`interactiveSpeechModel\` (11), \`InteractivosView\` (8: creación, búsqueda, eliminación, validación en vivo, badge INICIO, ejecución) y \`SpeechsView\` (2: pestañas); \`ConfiguracionView.test\` actualizado con las props nuevas.
- Bump a **1.9.0** en \`version.js\`, \`package.json\` y \`package-lock.json\`.

---

## [1.8.10] - Animaciones: vistas con movimiento, modales que suben y drawers der↔izq

Release de pulido visual: se reemplaza el fundido cruzado entre vistas por un deslizamiento horizontal direccional, los modales suben desde abajo al abrir (y bajan al cerrar) y los paneles laterales entran/salen por la derecha.

### Transición entre vistas

- \`useViewTransition\` calcula la dirección del cambio según el orden de pestañas (\`VIEW_ORDER\`): la vista entrante se desliza **opaca y por encima** de la saliente (\`view-enter-right/left\`), que deriva en parallax hacia el lado contrario (\`view-drift-left/right\`, ∓20%) y queda recortada (\`top/bottom\` + \`overflow: hidden\`) a la altura de la entrante; el fundido queda solo como fallback cuando la vista no está en el orden.
- Fix de superposición: las vistas llevan fondo opaco (\`var(--color-bg)\`) durante la transición para que la nueva no se transparente sobre la vieja; la saliente se alinea al pixel mediante un wrapper sin padding dentro de \`Suspense\` (antes quedaba desfasada por el padding \`p-4 sm:p-6\`); y la activa queda **sin clases al terminar** la transición (sin \`transform\`/\`will-change\` residual que afectaría a hijos \`position: fixed\`).
- El contenedor de vistas usa \`overflow-x-clip\` para que el deslizamiento no genere scroll horizontal momentáneo.
- **El scroll ya no se manipula al cambiar de vista**: se eliminaron el guardado/restauración de posiciones y el salto a tope; el navegador conserva la posición actual.

### Sin recarga entre vistas

- Las vistas se montan **una sola vez** y luego quedan ocultas (\`.view-transition-hidden\`, \`display: none\`): cambiar de pestaña ya no desmonta ni remonta componentes — no hay skeleton, y el estado de cada vista se conserva (página/orden de Tabla, columnas del Kanban, periodo del Dashboard, sub-tab de Útiles).
- Nuevo \`isHiddenView\` en \`useViewTransition\`; la vista saliente sigue animando su salida y al volver a mostrar una vista el navegador reinicia sus animaciones (el slide funciona en cada ida y vuelta).
- Precarga unificada en \`VIEW_IMPORTS\` (mapa clave→import) reutilizado por la precarga en idle y por **\`onMouseEnter\` en las pestañas**, que descarga el chunk antes del primer click.

### Modales con subida suave

- Nuevo hook \`useAnimatedPresence\` (\`useAnimatedPresence(isOpen)\` para padres que mantienen montado y \`useDelayedClose(onClose)\` para padres con render condicional) y keyframes \`modal-rise-in/out\`: el contenido sube 40 px con fade al abrir (0.25 s) y baja al cerrar (0.18 s), con backdrop en fade.
- Aplicado en \`Modal\` (Speechs y EventModal), \`OverlayPanel\` (Calendario, Bloc de Notas, Configuración, Ayuda, Importador CSV), \`ConfirmDialog\`, \`VerCasoModal\`, \`CasoEditModal\`, \`ReporteRapidoModal\`, \`PdfExportModal\` y los tres previews de importación de Configuración; los que desaparecían instantáneamente ahora animan la salida (con el contenido congelado durante el cierre). Calendario y Bloc de Notas pasan a montarse siempre con \`isOpen\` para poder animar el cierre.

### Sidebars der↔izq

- \`SidePanel\` (Filtros, Exportar CSV, Centro de Notificaciones) corrige la entrada: el panel se desliza **desde la derecha** (\`drawer-in\`, 100%→0) en lugar de subir 8 px, y vuelve hacia la derecha al cerrar (\`drawer-out\`); entrada y salida ahora son simétricas y coinciden con su documentación.

### Calendario: barra de filtros estandarizada

- \`CalendarFilters\` se reescribe sobre las primitivas estándar (\`FilterBar\`, \`FilterGroup\`, \`FilterCounter\`) como el Dashboard: labels en mayúsculas del sistema (se elimina el label interno duplicado de cada \`MultiSelect\`), ancho uniforme de los 5 grupos (\`flex: 1 1 150px\`, sin huecos vacíos al envolver), botón **Limpiar filtros** estilo "Limpiar sección" y contador \`Total: N eventos\` con la cantidad de eventos tras filtrar.
- \`MultiSelect\` (Calendario, Dashboard y Filtros globales) deja de pintar **pills bajo el control** —era la segunda línea por opción que hacía saltar la tarjeta al seleccionar—: la selección se resume **en una sola línea dentro del botón** (\`Opción A, Opción B\`, con truncate) y el chip X limpia toda la selección; el chip ahora usa \`--color-primary\`/\`--color-text-on-accent\` y la opción seleccionada del dropdown \`--ring\` (antes usaban \`--color-accent11\`, token inexistente que quedaba invisible).
- La tarjeta conserva **altura fija** al filtrar: **Limpiar filtros** queda siempre visible (deshabilitado con opacidad cuando no hay filtros activos) para que no haya reflow al activar el primer filtro.

### Mantenimiento

- Tests: \`useViewTransition\` reescrito (dirección, fallback fade, scroll intacto, vista activa sin clases en reposo), nuevo \`useAnimatedPresence.test.js\` (+5) y \`modal.test\` (+1 de rise); el smoke endurecido espera los grupos de Útiles.
- Bump a **1.8.10** en \`version.js\`, \`package.json\` y \`package-lock.json\`.

---

## [1.8.9] - Pulido general: scroll, Útiles, filtros y backups

Release de mantenimiento y pulido: fixes de scroll al abrir overlays, notificaciones y toolbars corregidas, reescritura de la vista Útiles, filtros con staging ("Aplicar Filtro"), export/import de backups con checksum canónico y el nuevo editor de campos para el pegado de ficha.

### Correcciones

- **Fix**: \`bodyScrollLock\` compensa el ancho de la barra de scroll con \`padding-right\` en \`body\` al bloquear el scroll y lo restaura exactamente al desbloquear (respetando el padding previo y el contador de overlays anidados). Abrir/cerrar cualquier overlay ya no elimina la barra de scroll ni desplaza el contenido.
- **Fix**: los overlays ya no mueven el scroll del fondo: \`useDialogA11y\`, \`useModal\`, \`ConfirmDialog\`, \`CasoEditModal\`, \`ReporteRapidoModal\`, \`NotesSearch\`, \`GlobalSearch\` y \`OverlayPanel\` pasan a \`useLayoutEffect\` con \`preventScroll\`; \`VerCasoModal\` bloquea el scroll por \`casoId\` y el Tour ya no desplaza la página.
- **Fix**: en \`NotificationCenter\` el texto de los avisos largos se corta con \`min-w-0\`/ellipsis en vez de desbordar la card; el ícono de \`NotificationBell\` se alinea con \`align-middle\`.

### Filtros con staging (Aplicar Filtro)

- \`FilterModal\` trabaja sobre un borrador local: los cambios solo se escriben al tocar **Aplicar Filtro** y X/Escape los descartan; nuevo botón **Limpiar sección**, contador de previsualización contra \`baseCasos\` y aviso "Filtro aplicado: N caso(s)".
- \`SidePanel\` expone \`startClose\` (forwardRef) para cerrar con la animación; App estabiliza los handlers del filtro y agrega el chip **Limpiar todo**; Dashboard y \`DashboardFilters\` memoizan cálculos y los 9 gráficos se renderizan sin animación (\`isAnimationActive={false}\`) para que el filtrado sea instantáneo.

### Cambio de vista sin pantalla en blanco

- \`App.jsx\` envuelve cada vista lazy en \`Suspense\` con skeleton de contenido y precarga en idle de 9 imports; la vista anterior durante el crossfade sale del flujo (\`.view-transition-exit\` con \`position: absolute\`) y el scroll solo se restaura de forma condicional (\`useViewTransition\`).

### Speechs y componentes

- \`Modal\` acepta \`subheader\`; el editor de Speechs pasa de \`OverlayPanel\` a \`Modal\` ("2xl") con subheader y footer.
- \`PlantillasView\`: confirmación de borrado con \`open\`/\`onCancel\` explícitos.
- \`globals.css\`: \`.input-optimized\` se declara antes de \`@tailwind utilities\` (las utilidades \`pl-*\`/\`text-*\` de Tailwind lo pueden sobreescribir) y se elimina el hack \`.pl-8\`.

### Vista Útiles reescrita

- Orden de pestañas agrupado (Textos: Speechs, Objeciones, Conversación, Pasos; Directorios: Aseguradoras, Mapeo, Lesiones, Tránsito; Otros: Pro Legal, Condicionales, Plantillas) persistido en \`utilesTabOrder\` con migración automática para configuraciones que guardaban el orden anterior.
- Pills de las pestañas en una sola línea con scroll horizontal (\`.tab-strip\`) fuera de la vista de lista; badges reales en Conversación Sugerida (mensajes configurados), Pro Legal (mapeos con carga pro legal) y Plantillas (cantidad de plantillas).
- Títulos de página redundantes eliminados en Objeciones, Pasos, Mapeo, Plantillas, Pro Legal y Condicionales, con toolbars reordenados bajo una misma lógica: búsqueda/orden/crear-importar primero, exportar siempre al final.
- \`CondicionalesView\`: una sola tabla con thead sticky, encabezado de estudio colapsable (chevron + cantidad de condiciones) y filas expandidas con \`rowSpan\`; scroll único de 560px sin doble barra. El contador "no toman" vive en la toolbar.

### Export / Import de backups

- Checksum canónico: JSON con claves ordenadas recursivas + SHA-256 (FNV-1a como fallback sin WebCrypto), de modo que la verificación no dependa del orden de claves; compatibilidad con el formato legacy (string hex) y con el objeto \`{alg, sum}\`.
- \`importBackup\` recalcula el checksum tras migrar backups v1/v2 (fix: crasheaba con ReferenceError por uso antes de declarar \`warnings\`), acepta \`omitirChecksum\` para importar igualmente con aviso, y \`parseBackupJSON\` tolera BOM inicial y devuelve \`checksumMismatch\` con el backup parseable.
- Configuración → Datos: si el checksum no coincide aparece el aviso "Checksum no coincide" con botón **Importar igualmente**; el preview del respaldo muestra versión y fecha, y el JSON se muestra con ajuste de línea (\`pre\`).
- \`validateConfigExport\` e \`importConfigFromJSON\` aceptan claves con sufijo \`-art-tracker\` y archivos con BOM.

### Pegado de ficha configurable

- Nuevo catálogo \`fichaFields\` (\`DEFAULT_FICHA_FIELDS\` + \`getFichaFields\`): por campo se definen etiqueta, palabras clave y destino; el orden de la lista es el orden de evaluación y las palabras clave se anclan al inicio de una línea seguida de ":" o "-", sin distinguir mayúsculas ni acentos (gana la más larga y se usa la primera ocurrencia).
- \`parseFicha(texto, config)\` aplica las transformaciones por destino (mayúsculas para nombre/localidad, limpieza de paréntesis en ART, split de tags/comentarios) y \`CasoEditModal\` pasa la config al pegar.
- Nueva sección **Configuración - Avanzado - Pegado de Ficha**: editor de campos (etiqueta, palabras clave, destino, reordenar, agregar/eliminar, restaurar por defecto) con aviso de palabras clave duplicadas.

### Mantenimiento

- Nuevos tests: \`referentialChecks\` (+2 de migración del orden de Útiles), \`CondicionalesView.test.jsx\` (4), \`UINav\` (+\`singleLine\`), \`helpers\` (+7 de parseFicha configurable), \`FilterModal.test.jsx\` (7 de staging), \`backupService\` (+6: checksum canónico, legacy, BOM, mismatch, omitirChecksum, TDZ) y \`backupRegression\` (+3 de config con claves con sufijo).
- Suite: **756 tests en verde** en 67 archivos; build de producción OK.
- Bump a **1.8.9** en \`version.js\`, \`package.json\` y \`package-lock.json\`.

---

## [1.8.8] - Sidebars unificados y header reorganizado

Release que reorganiza el header principal y unifica Filtros, Exportar CSV y Centro de Notificaciones en tres sidebars con la misma lógica visual de pills del resto de la app. Incluye además el filtro global de casos (work de 1.8.7, sin entry previa).

### Header

- Fila 1: \`Caso\`, \`Exportar\`, \`Notas\`, \`Calendario\`, \`Configuración\` y \`Ayuda\` + iconos sueltos (Filtros, Exportar CSV, Centro de Notificaciones, Descargar PWA), todos con padding \`p-2.5\` uniforme.
- Fila 2: buscador, chips de filtros activos y botones \`Caso\` (sólido) y \`Reporte\` (outline).

### Sidebars unificados (\`SidePanel\`)

- Nuevo componente base \`src/components/common/SidePanel.jsx\`: drawer derecho, overlay con blur, animación de entrada/salida idéntica a la de notificaciones, slots \`actions\`, \`subheader\` y \`footer\`, y ancho ≤25% (\`w-1/4 max-w-[560px] min-w-[320px]\`).
- **Filtros**, **Exportar CSV** y **Centro de Notificaciones** migran de modal/diálogo propio a \`SidePanel\`, con \`FilterChip\`/\`FilterGroup\` como pills estándar y footers fijos con contadores.

### Indicador de filtro activo

- Badge de punto en el ícono de Filtros (fila 1) con \`title\` dinámico.
- Chips \`FilterChip\` de cada filtro activo con quita individual (×) y chip "Limpiar" junto al buscador.
- Iconos diferenciados: \`FileSpreadsheet\` para Exportar CSV y \`Download\` para Descargar PWA.

### Filtros globales unificados y multi-selección

- **Una sola fuente de filtros para toda la app**: la barra "Filtros analíticos" del Dashboard pasa a editar el mismo \`filtroGlobal\` de la sidebar (antes era un state local aislado que no afectaba al resto de las vistas). Los cambios se reflejan en la sidebar, en los chips del header y en todas las vistas (Mi Espacio, Tabla, Kanban, Reportes). Su "Limpiar filtros" limpia solo sus 6 dimensiones; el "Limpiar" del header limpia todo.
- **Multi-selección por dimensión**: cada dimensión del \`filtroGlobal\` (Estado, Aseguradora, Localidad, Estudio, Tipo, Origen y la nueva **Provincia**) pasa a array, con OR dentro de la dimensión y AND entre dimensiones; migración automática del shape escalar persistido en \`app-filters\`.
- \`FilterModal\` (sidebar): layout de una columna con \`MultiSelect\` por dimensión — corrige el solapamiento de texto a 320px y permite elegir varias opciones a la vez.
- \`DashboardFilters\` (Analítica) también sobre \`MultiSelect\`; \`computeMetrics.aplicarFiltros\` acepta arrays, por lo que la pestaña Analítica ahora respeta el filtro global de la sidebar (antes lo ignoraba).
- Chips del header: un chip por valor seleccionado con quita individual.

### Cabeceras plegables por vista

- \`SectionHeader\` acepta \`storageKey\`: al contraer queda solo el chevron, sin card (se ocultan icono, título, descripción y el contenedor). En Tabla, Kanban y Reportes el chevron se superpone a la barra de mes/día, a la altura de las tarjetas de día, sin generar una fila vacía (\`overlayCollapsed\`); en el resto de vistas queda alineado a la derecha. Estado por vista persistido en localStorage (\`app.sh.<clave>\`), default expandido. Activado en Dashboard, Tabla, Kanban, Reportes, Notas, Calendario, Útiles, Ayuda y Configuración.

### Correcciones y mantenimiento

- **Fix**: loop infinito de render en \`EventModal\` (\`casos\` en las deps de un \`useEffect\` con default \`[]\` creaba una referencia nueva en cada render).
- **Fix**: \`Building2\` y \`CircleDot\` sin importar en \`Dashboard.jsx\` → \`ReferenceError\` al abrir las pestañas Estudios y Estados.
- \`.gitignore\`: ignorar directorios literales \`~\` (evita ingerir el perfil de usuario con \`git add -A\`).
- Tests: \`testTimeout\`/\`hookTimeout\` 15000 en \`vitest.config.mjs\` (suite fiable en máquinas lentas); **721 tests en verde**.
- Bump a **1.8.8** en \`version.js\`, \`package.json\`, \`package-lock.json\` y los README/CHANGELOG.

---

## [1.8.7] - Filtro global con modal

### Funciones nuevas

- **Filtro global desde el header**: nuevo botón "Filtros" (icono de embudo) en la barra superior que abre un modal con 7 dimensiones — Estado, Aseguradora, Localidad, Estudio, Tipo, Origen (del último reporte del caso) y Teléfono (prefijo numérico). (#3-7)
- El filtro es **una única fuente de verdad** (\`filtroGlobal\` en \`FiltersContext\`): App lo aplica una sola vez sobre el listado filtrado y **todas las vistas** (Dashboard, Tabla, Reportes, Kanban y Mi Espacio) lo heredan por composición, sin duplicar lógica por vista.
- **Persistencia**: los filtros globales se guardan en \`localStorage\` junto a los filtros existentes (\`app-filters\`) y se restauran al reabrir la app.
- **"Limpiar filtros"** disponible dentro del modal cuando hay cualquier dimensión activa.

---

## [1.8.6] - Portadas contraíbles y roundtrip de origen

Release de robustez de UI y datos:

### Cambios de UI

- **Portada de las vistas contraíble**: el encabezado de sección (título + descripción) de las 8 vistas principales ahora es contraíble mediante un chevron; el estado se persiste en \`localStorage\` por sección y se restaura al reabrir. (#1)
- **Se quitó el botón "Reprogramar" del modal de detalle de caso** (VerCasoModal); el flujo de reprogramación se gestiona desde el reporte rápido (estado "Reprogramado"). Se eliminaron el handler y la prop muertos. (#9)
- **Se quitó el ícono decorativo \`MapPin\` del Dashboard** (import y JSX), eliminando la advertencia de dependencia sin uso. (#11)

### Datos y exportación

- **El origen real del reporte se preserva en el round-trip export/import CSV**: el export escribe el tag \`[origen]\` y el import lo recupera sin forzar "Operador" cuando el archivo trae un origen válido (incluye orígenes no canónicos). (#8)

### Mantenimiento

- Bump a **1.8.6**; build de producción verificado.

---

## [1.8.5] - Navegación unificada por pills

Release que aplica la misma lógica visual de **Configuración y Ayuda a toda la app**: navegación por pills/dock, encabezados de sección e íconos de tip en las 8 vistas principales.

### Primitivas de navegación compartidas

- Nuevo \`src/components/common/UINav.jsx\` con \`NavDock\` (dock horizontal con pills de grupo, activo con fondo accent sólido) y \`SubPills\` (pills secundarias rounded-full, activo con borde/fondo accent + badge de contador). Cubiertas por \`UINav.test.jsx\` (5 tests).
- **Dashboard**: la barra de pestañas tipo "browser" (subrayado) pasa a \`NavDock\` + \`SectionHeader\` dinámico con ícono, título y descripción por tab.
- **Mi Espacio**: secciones en grid de tarjetas → \`NavDock\`; el bloque "Sugerencias para vos" → tip estandarizado con borde accent e ícono 💡; las tarjetas se pulen a \`rounded-xl\`.
- **Útiles**: pills \`.category-tab\` → \`SubPills\` con badges (conserva el toggle grid/lista) + \`SectionHeader\` por sub-vista.
- **Calendario**: segmented control de la toolbar → \`SubPills\` + \`SectionHeader\`.
- **Kanban, Tabla, Reportes y Bloc de Notas**: encabezado unificado con \`SectionHeader\` (título + descripción).

### Mantenimiento

- Bump a **1.8.5** en \`version.js\`, \`package.json\`, \`package-lock.json\` y los README.
- Tests actualizados y **679 tests en verde**; \`npm run build\` compila sin errores.

---

## [1.8.4] - Configuración y Personalización

Release de rediseño visual y simplificación de **Configuración**: interfaz unificada, menor carga visual e iconografía consistente en las 17 secciones.

### Navegación e identidad visual

- **Pills superiores unificadas**: grupos y subsecciones como pestañas integradas con iconos y estados consistentes (activa con acento).
- **Encabezado de sección unificado** (\`SectionHeader\`): ícono, título y descripción para las 17 secciones.
- **Primitivas de sección** (\`src/components/configuracion/ui.jsx\`): \`ConfigSection\`, \`ConfigSectionTitle\`, \`ConfigRow\`, \`ConfigField\`, \`ConfigGrid\`, \`ConfigTip\` y \`ConfigDivider\` para construir secciones homogéneas.
- Bloques de "Sugerencias" estandarizados con el mismo estilo e ícono en todas las secciones; tarjetas \`.config-section\` pulidas (sombra sutil y caja consistente).

### Vistas y Dashboard

- **Registro único del Dashboard** (\`src/features/dashboard/dashboardConfig.js\`): pestañas y widgets compartidos entre el render y el editor de Apariencia → Vistas; el editor normaliza órdenes legacy e inyecta widgets faltantes (\`getOrderedDashWidgets\`).
- **Iconografía por pestaña y widget**: cada pestaña y widget tiene su propio ícono (la pestaña Rendimiento ya no duplica el ícono de Analítica).
- **Editor de vistas con iconos** (\`ViewSectionEditor\`): el Drag & drop de Mi Espacio, Tablero, Tabla, Reportes y Útiles ahora muestra el ícono de cada bloque.
- **Mi Espacio con 9 bloques**: "Próxima actividad" y "Próximos eventos" se configuran por separado; los órdenes existentes se migran de forma transparente.

### Idiomas

- La aplicación pasa a **Español / English**: se eliminó la opción "Português"; una configuración previa en \`pt\` se **migra automáticamente a "es"** al abrir Configuración.

### Mantenimiento

- Bump a **1.8.4** en \`version.js\`, \`package.json\`, \`package-lock.json\` y los README.
- Tests nuevos: \`dashboardConfig.test.js\` (registro y normalización de órdenes), \`ui.test.jsx\` (primitivas) y actualización de \`miEspacioConfig.test.js\` (9 bloques + migración legacy).
- Manual de usuario, README y PROJECT_CONTEXT actualizados.

---

## [1.8.3] - Estadísticas y Cálculos

Release que corrige todos los motores estadísticos para que trabajen exclusivamente con **días efectivamente laborables**, deduciendo la disponibilidad real del operador.

### Nueva fórmula de referencia: días hábiles efectivos (FH)

- Todos los promedios, ritmos, tendencias, comparativas y metas usan ahora **FH = TM − FS − In − Fe − Va** (total días del mes − fines de semana − inasistencias − feriados − vacaciones), con FS según los \`workingDays\` del perfil (no fijos a sáb/dom).
- Nueva helper \`diasEfectivosEnRango(rango, workingDays, availability)\` en \`src/features/analytics/periodUtils.js\`: devuelve la lista de ISO de días hábiles efectivos. \`diasHabilesEnRango\` acepta \`availability\` y descuenta esos días (retrocompatible).
- Regla de vacaciones/feriados/inasistencias: **solo descuentan días laborables**; nunca sábados, domingos ni días ya descontados. Los solapes (vacación ∩ feriado) se cuentan una sola vez.

### Disponibilidad (Mi Espacio)

- \`getAvailabilitySummary\` (ópera sobre \`workingDays\` del perfil) cuenta solo días laborables efectivos: \`vacationDays\`/\`holidayDays\`/\`absenceDays\`/\`dayOffDays\` restringidos a FS, y \`totalDays = scheduled − effective\` (deduplica solapes). Corrige el bug donde \`effective + totalDays\` superaba los días programados y las vacaciones contaban sábados/domingos.
- \`getWeeklyGoalProgress\` respeta el **último día hábil real de la semana** (según \`workingDays\`, no fijo al viernes) y filtra días no efectivos del conteo.
- \`getDayPaceMetrics\` promedia sobre los **últimos 30 días hábiles efectivos** (antes 30 días corridos pese al comentario).

### Analítica y tendencias

- \`computeResumenPeriodo\` y \`computeDiaSemana\` reciben \`availability\`: el \`promedioDiario\` y las ocurrencias por día descuentan vacaciones/feriados/inasistencias.
- \`promedioPersonalReciente\` respeta \`workingDays\` del perfil (antes un Set fijo \`[1,2,3,4,5]\`) y descuenta días no efectivos.
- \`proyeccionObjetivos\`: \`diasHabilesRestantesSemana\` y el ritmo de los últimos 14 días usan días efectivos.
- Series de dashboard y exporte: \`buildSeries\`/\`computeMetrics\` (\`seriesByDay\`, \`weeklySeries\`) y \`ActivityChart\` omiten días no efectivos; \`useDashboardData\` provee \`workingDays\` + \`availability\` desde el store del operador.
- \`csvAnalitico\` recibe \`availability\` en opts; el KPI pasa a llamarse "Días hábiles efectivos en período".

### Mantenimiento

- Bump a **1.8.3** en \`version.js\`, \`package.json\`, \`package-lock.json\` y los README.
- Tests: \`periodUtils.test.js\` (FH y solapes), casos de \`getAvailabilitySummary\` no estándar, FH en \`analyticsEngine\` y series en \`computeMetrics\`.
- Manual de usuario, README y PROJECT_CONTEXT actualizados.

---

## [1.8.2] - Exportaciones y Documentación

Release enfocado en exportaciones completas y ejemplos reales.

### Exportación CSV analítica

- \`CsvExportModal\` incorpora un toggle **"Detalle por caso" / "Analítico (resumen)"**: el modo analítico genera un único \`AppSeguimiento_Analitico_YYYY-MM-DD.csv\` con las secciones KPIs, Productividad, Conversión, Estados, Estudios, Aseguradoras, Localidades, Tendencias, Comparativas, Períodos y Métricas para el rango seleccionado (desde/hasta o año actual).
- Nuevo \`buildCsvAnalitico\` en \`src/features/export/csvAnalitico.js\`, que normaliza el rango a \`{ startISO, endISO }\` y consume los arrays reales de \`computeMetrics\` (\`byStatus\`, \`byStudy\`, \`byAseguradora\`, \`byLocalidad\`, \`seriesByDay\`) sin emisiones \`[object Object]\`.
- Correcciones de integridad en el archivo (se eliminaron caracteres corruptos residuales).

### PDF de Mi Espacio (reporte de supervisor)

- \`PdfExportModal\` pasa de 5 a **10 secciones**: perfil, jornada, métricas, semanales, resumen, **disponibilidad, progreso de metas, próximos eventos, estadísticas de efectividad por día efectivo y configuración**.
- Nuevas métricas incorporadas vía \`operatorMetrics\`: \`getAvailabilitySummary\`, \`getWeeklyGoalProgress\`, \`getDayPaceMetrics\` y \`getProximosEventos\` (eventos del calendario del operador, máx. 8).
- \`OperatorView\` enlaza los eventos del operador al modal de exportación.

### Ejemplos de casos reales y pegado de ficha

- \`EjemplosCasos\` reemplaza los 3 casos ficticios por **4 casos reales** con ART + código interno \`(88)\`, horario de cita, operador "Yoel Libay" y cita dinámica con la fecha de hoy: RAMIREZ EVELIN DAIANA (3416699834, ZAVALLA, PREVENCION), BASSANO FRANCO GABRIEL (3518089513, CORDOBA CAPITAL, LA SEGUNDA), CONTRERAS SAAVEDRA CARLOS EDUARDO (1123310439, BANFIELD, SWISS MEDICAL) y LOPEZ CARLA CELESTE (1136044767, SAN MARTIN, LA SEGUNDA).
- \`parseFicha\` ahora adiciona el campo \`HORARIO:\` a las observaciones (formato "Horario confirmado: HH:MM-HH:MM"), manteniendo el resto de los campos y la limpieza del \`(88)\` del ART.

### Mantenimiento

- Bump a **1.8.2** en \`version.js\`, \`package.json\`, \`package-lock.json\` y los README.
- Manual de usuario (Guía PDF/TXT) con nueva sección 16 "Exportaciones".
- Tests: \`csvAnalitico.test.jsx\` (7), \`EjemplosCasos.test.jsx\` (6) y \`helpers.test.js\` ampliado con \`HORARIO\` aditivo.

---

## [1.8.1] - Consistencia Visual y Experiencia de Uso

Release de pulido visual y UX sobre la cadena 1.8.x. Incluye el Pegado Inteligente que estaba en [Unreleased] (no hubo release 1.8.0 independiente).

### Filtros unificados

- Nuevas primitivas reutilizables en \`src/components/common/filters/\`: \`FilterBar\`, \`FilterGroup\`, \`FilterLabel\`, \`FilterChip\` y \`FilterCounter\`, para estandarizar labels, contadores y estados activos de todos los filtros.
- \`MonthDayFilterBar\` (mes/período), \`DashboardFilters\` (panel del dashboard) y \`ReporteGuardadoBar\` refactorizados sobre estas primitivas sin cambiar comportamiento ni salida visual.

### Pipeline con multi-selección

- \`PipelineBar\` permite seleccionar varios estados a la vez (toggle suma/remueve con \`aria-pressed\`): los segmentos deseleccionados se atenúan y la barra resalta en el color del estado seleccionado superpuesto.
- Semántica \`quickFilter\`: \`tipo: "estado"\` acepta un array de valores (OR) además del string legacy. \`aplicarQuickFilter\`, \`quickFilterValues\` y \`quickFilterEstados\` viven en \`src/utils/filtrarQuickFilter.js\` (antes inline en \`App.jsx\`) y \`contarCasosPorEstado\` en \`src/utils/casosStats.js\`.
- Footer de la barra: "Filtrado por: A, B (+N)" con botón "Limpiar"; contadores memorizados con \`useMemo\`.
- \`DashboardFilters\` sigue escribiendo \`tipo: "grupo"\` (string) sin cambios.

### Cuadros de búsqueda + botón X

- Nuevo \`SearchInput\` (\`src/components/common/SearchInput.jsx\`) con lupa alineada, \`pl-8/pr-8\`, botón X para limpiar visible solo con texto (al pulsarlo refoca el input) y variante \`compact\`. \`TextInput\` ahora reenvía la ref (\`forwardRef\`), retrocompatible.
- Reemplazados los inputs de búsqueda en: barra global de casos, Útiles, Speechs, Mapa, Objeciones, Condicionales, Mapeo, Notas (compact), Glosario, FAQ y Plantillas. \`ReporteRapidoModal\` conserva \`TextInput\` por restricciones de layout.
- \`NotesSearch\`, \`CaseLinker\` y \`GlobalSearch\` (búsquedas en inputs flex de header) suman botón X para limpiar.

### Búsqueda global (Ctrl+K)

- Modal agrandado (\`max-w-3xl\`, mayor altura y más alto en pantalla), botón de limpieza y contador "N resultado(s)" cuando hay búsqueda con resultados; hints de tag/comentario restilizados.

### Reportes: orden fijo

- La vista de Reportes fija el orden \`MonthDayFilterBar\` → \`PipelineBar\` → Reportes Guardados → Lista → Paginación, moviendo \`ReporteGuardadoBar\` justo debajo de la barra de distribución.

### Modal de caso (VerCaso)

- Footer de acciones en una sola fila con wrap (Editar, Reporte, Reprogramar, Notas, Calendario, Eliminar), eliminando la separación izquierda/derecha.
- "Historial de reportes" pasa a un colapsable "Reportes del caso (n)" con agregado inline, plantillas (\`TemplateSelector\`) y edición/eliminación por reporte con confirmación (misma lógica que \`CasoEditModal\`), persistiendo vía \`onActualizarCaso\`.

### Modales apilables

- \`useModalStack\` (\`src/hooks/useModalStack.js\`) centraliza la pila VerCaso → Editar / Reporte Rápido.
- Editar y Reporte desde VerCaso ya no lo desmontan: se apilan encima con \`z-submodal\` (60) mientras el modal base queda \`z-modal\` (50), con \`inert\` (sin foco ni clic) y su trampa de foco desactivada. Al cerrar el modal superior se vuelve al caso.
- Eliminar un caso desde el editor cierra también el modal de VerCaso subyacente.

### Mi Disponibilidad rediseñada

- \`AvailabilityCard\` dividido en \`src/features/operator/components/availability/\` (\`AvailabilityCard\`, \`AvailabilityHeader\`, \`AvailabilityMonthStrip\`, \`AvailabilityTabs\`, \`AvailabilityStatus\`, \`AvailabilityList\`, \`AvailabilityEditForm\`), con CRUD y almacenamiento intactos.
- Nuevo strip mensual: próximos 6 meses con un punto por mes que tiene registros y resaltado del mes actual.
- Colores hex (\`#F59E0B\`, \`#EF4444\`) reemplazados por variables CSS (\`--color-warning\`, \`--color-danger\`), preservando los 3 temas.

### Mantenimiento

- Bump a **1.8.1** (absorbe el Pegado Inteligente que estaba en [Unreleased]).
- Tests nuevos: \`src/utils/filtrarQuickFilter.test.js\` (12 casos) para el contrato multi-estado; suite existente en verde.

### Pegado Inteligente (Tipos de Ingreso)

- Detección automática del tipo de ingreso al pegar una ficha completa: el sistema analiza el texto pegado con palabras clave configurables por el operador en Configuración → Tipos de Ingreso. Proceso determinístico (sin IA) con prioridad configurable (1 = alta, 3 = baja).
- Palabras clave preconfiguradas para los 5 tipos de ingreso por defecto (ej: "cirugia", "tratamiento", "enfermedad", "itinere").
- Nuevo editor de palabras clave y prioridad en Configuración → Tipos de Ingreso: se agregan palabras clave separadas por coma y se asigna prioridad de detección (1 alta, 2 media, 3 baja).
- Rehidratación automática: configuraciones existentes heredan los campos \`keywords\` y \`keywordsPriority\` sin perder datos. Los strings legacy de \`tiposIngreso\` se convierten a objetos \`{ v, keywords, keywordsPriority }\` de forma transparente.

### Corrección: portapapeles en entornos restringidos

- Nuevo util compartido \`copyToClipboard\` con fallback seguro (textarea + \`execCommand("copy")\`) para entornos donde \`navigator.clipboard\` no está disponible (HTTP, escritorios remotos, etc.). Todos los 8 llamadores directos del portapapeles refactoreados: nunca más se produce un Runtime Error.
- Mensajes toast consistentes de éxito/error en todos los componentes que copian al portapapeles.

---

## [1.7.12] - QA, Integración y estabilización 1.7.x

### Control de calidad

- Revisión integral de Mi Espacio 2.0 y del flujo principal del operador (centro "Hoy", pendientes, búsqueda global, backup, dashboard, calendario, tipografía y auditoría visual en los 3 temas).
- Nueva prueba de render de \`TodayCenter\` (bloques con/sin datos y respeto del orden configurado). Suite completa: 592 tests pasando sin regresiones desde 1.7.11 (589 + 3 nuevos).
- Verificación de que no quedan rastros del sistema de automatizaciones: solo referencias históricas en documentación; archivos \`CasosRelevantes\`/\`TodaySummary\` eliminados ya no existen.
- Confirmado que los componentes nuevos usan exclusivamente variables CSS (sin colores fijos), cumpliendo la compatibilidad con los 3 temas.

### Documentación

- Tour interactivo paso 6 actualizado a "Mi Espacio: tu centro de trabajo" (bloques del "Hoy" y edición del orden en Configuración → Apariencia → Vistas).
- Guía "Mi Espacio" (sección 5) reescrita para el centro de trabajo "Hoy" con sus bloques.
- FAQ y Glosario actualizados: nueva entrada "Centro 'Hoy'".
- Ayuda → Mi Espacio actualizada (bloques nuevos: Bienvenida, Productividad, Accesos personales; edición de orden).
- Configuración: etiqueta "Insight destacado en el 'Hoy'" (antes "… en Mi Jornada").
- README ×3 y PROJECT_CONTEXT alineados a 1.7.12.

### Mantenimiento

- Corrección en \`package-lock.json\`: \`node_modules/wbuf\` vuelve a su versión real 1.7.3, coherente con el tarball resuelto y su integridad.
- Sin funcionalidades nuevas y sin IA: release de estabilización y documentación.

## [1.7.11] - Mi Espacio 2.0

### Centro de trabajo "Hoy"

- La sección "Hoy" de Mi Espacio se convierte en un centro de trabajo diario: una sola página con 8 bloques en orden configurable.
- Bloques (orden por defecto): Hoy/Bienvenida, Mi Jornada, Próxima actividad, Pendientes, Productividad, Metas, Acciones rápidas y Accesos personales.
- Los bloques sin datos del día (pendientes, productividad, próxima actividad) se omiten automáticamente para no inflar la vista.
- Perfil, disponibilidad, editor de metas y detalle de accesos permanecen como secciones secundarias de Mi Espacio.

### Nuevas secciones

- **Hoy/Bienvenida**: saludo dinámico, fecha/día/hora, "X días restantes del mes", estado de la meta diaria y chip de próxima actividad.
- **Productividad**: tiles de casos, reportes, firmas y actividad del día (getDailyGoalProgress + getDayClosureData), ritmo actual vs. promedio/habitual con proyección mensual, y línea de actividad diaria (TimelineActividades).
- **Metas**: objetivos diarios, progreso semanal y próximo hito; respeta las preferencias de proyección e hitos.
- **Accesos personales**: resumen compacto (nunca muestra contraseñas) con acceso directo a la gestión completa.
- **Próximos eventos**: próximos compromisos del calendario (máx. 5, excluye cancelados/completados/pasados; Hoy/Mañana/En N días).

### Orden configurable

- Configuración → Apariencia → Vistas incluye el editor "Mi Espacio" con las 8 secciones en el orden deseado y botón "Restaurar defecto".
- El orden se persiste en \`operatorSettings.miEspacioOrder\` (mismo almacén de Mi Espacio, sin stores paralelos).

### Mantenimiento

- Se elimina \`MiJornadaView.jsx\` (reemplazado por \`TodayCenter.jsx\`).
- Helpers puros nuevos \`getDiasRestantesDelMes\` y \`getProximosEventos\` en \`operatorMetrics.js\`; configuración centralizada en \`miEspacioConfig.js\`.
- La pestaña "Mi Jornada" pasa a llamarse "Hoy" en la navegación de Mi Espacio.

## [1.7.10] - Reportes Guardados y Exportaciones

### Reportes guardados

- Nueva funcionalidad "Reportes guardados" en la vista Reportes: permite almacenar configuraciones de filtros con un nombre descriptivo y reutilizarlas.
- Almacén en IndexedDB (tabla \`saved_reports\`, schema v10): persiste entre sesiones y viaja en backup/export/import sin configuración adicional.
- CRUD completo: crear, renombrar, duplicar, eliminar y re-guardar (reemplazar) un reporte, con confirmación en reemplazos y borrados.
- Filtros capturados: período (mes/año/días), búsqueda, busquedaFiltro (todos/activos/pendientes/hoy), estado, aseguradora, localidad, estudio y tipo de ingreso.

### Panel de filtros en Reportes

- Nuevo panel con 5 selects (estado, aseguradora, localidad, estudio, tipo de ingreso) en la vista Reportes, debajo de la barra de fechas.
- El filtrado del panel reutiliza la función \`aplicarFiltros\` de \`computeMetrics.js\`, sin duplicar lógica de filtrado.

### Exportación CSV del reporte

- Botón "Exportar CSV" que genera un archivo con el listado filtrado del reporte.
- Nombre de archivo descriptivo: \`Reporte_{nombre}_{periodo}_{fecha}.csv\`.
- Reutiliza escapeCSV/sanitizeCSV del sistema CSV existente.

## [1.7.9] - Analítica Operativa

### Analítica operativa (pestaña Analítica del Dashboard)

- Exploración operativa ampliada: filtros por estado, aseguradora, localidad, estudio, provincia y tipo de ingreso.
- Las opciones de los filtros se derivan del período seleccionado (mes/días) en el filtro global.
- Los KPIs, gráficos y distribuciones responden a los filtros de exploración sin alterar las demás pestañas.
- Widgets Reprogramaciones y Citas próximas incorporados a la pestaña Analítica.
- Exportación CSV de la exploración: KPIs + distribución por estados, categorías, aseguradoras, localidades, estudios, provincias y tipos de ingreso.

### Evolución del período seleccionado

- Las series diaria y semanal (casos y firmas) se anclan al mes seleccionado en lugar de "últimos 30 días".
- Títulos dinámicos que reflejan el rango visible en cada gráfico.

### Correcciones

- PhoneLink: las acciones de llamada usan siempre el esquema \`tel:\` con el título "Llamar" (se elimina la rama WhatsApp/móvil).
- Logro de Objetivos: la meta mensual usa la configurada en Mi Espacio (metas del operador) en lugar de un valor fijo.
- Tooltips de gráficos: se elimina el sufijo redundante "casos" en barras de provincia, tipo, estudio y en los donuts.
- PipelineBar (Kanban): las barras dejan de ser interactivas (solo visuales); el filtrado se mantiene desde la leyenda.
- Ayuda: se elimina la vista "Cómo usar" (sin uso activo) y "Ejemplos de casos" se integra dentro de la pestaña Ayuda.
- La pestaña activa de Configuración y de Útiles ya no se persiste; al reingresar se abre en la sección inicial.
- Dashboard: nuevo control "Filtro activo" con botón "Limpiar filtro" al aplicar una acción rápida.
- Motor de métricas: \`aplicarFiltros\` ahora soporta también \`aseguradora\` y \`localidad\`.

### Limpieza

- Se elimina en profundidad el sistema de automatizaciones: código, configuraciones, documentación y changelog actualizados (schema IndexedDB v9).

## [1.7.8] - Dashboard Configurable

### Nuevos widgets del Dashboard

- **CitasWidget**: muestra eventos tipo cita próximos 7 días, enlazados a casos, con badge de estado (OK/Pendiente).
- **ReprogramacionesWidget**: lista casos con estado "Reprogramado", ordenados por última actividad, click para ver caso.
- **AseguradorasWidget**: top 6 ART por cantidad de casos, con barra de conversión (firmos/total), click para filtrar por ART.

### WidgetWrapper estandarizado

- Nuevo componente \`WidgetWrapper.jsx\`: wrapper React.memo para todos los widgets del dashboard.
- Props: \`title\`, \`icon\`, \`period\`, \`loading\`, \`error\`, \`empty\`, \`emptyMessage\`, \`emptyIcon\`, \`children\`.
- Estados: carga, error, vacío, contenido — todos consistentes con el Design System.

### Restaurar defecto

- Nuevo botón "Restaurar defecto" en Configuración → Dashboard → Orden de pestañas.
- \`restoreDashboardDefaults()\` en \`useAppStore\`: resetea \`dashTabOrder\`, \`dashWidgetOrder\`, \`dashActiveFilter\`, \`dashTab\`.

### Persistencia del Dashboard

- \`app-view-orders\` (Zustand persist) para \`dashTabOrder\`/\`dashWidgetOrder\`.
- \`config-art-tracker\` para visibilidad de widgets.
- \`app_analytics_period\` para período de Insights.
- Orden de pestañas y widgets se persiste y sobrevive a recargas.

### Optimizaciones

- \`React.memo\` en todos los widgets nuevos.
- \`useMemo\` para \`filterLabel\` en Dashboard.jsx.
- \`filterLabel\` calculado según período activo (Hoy, Semana, Mes, etc.).

## [1.7.4] - Sistema de Plantillas

### Plantillas reutilizables

- Nueva tabla \`templates\` en \`appDB\` (schema v6) con campos: \`id\`, \`name\`, \`category\`, \`type\`, \`content\`, \`active\`, \`createdAt\`, \`updatedAt\`.
- CRUD completo: \`createTemplate\`, \`updateTemplate\`, \`deleteTemplate\`, \`duplicateTemplate\`, \`toggleTemplateActive\`, \`getTemplatesByType\`, \`getAllTemplates\`, \`getTemplateById\`.
- Cada plantilla tiene un **tipo** (\`nota\`, \`reporte\`, \`evento\`, \`comentario\`) que determina qué campos contiene en \`content\`.
- Sistema de **variables** resolubles: \`{NOMBRE}\`, \`{TELEFONO}\`, \`{FECHA}\`, \`{HORA}\`, \`{ASEGURADORA}\`, \`{ESTUDIO}\`, \`{ESTADO}\`, \`{OPERADOR}\`, \`{LOCALIDAD}\`, \`{PROFESION}\`. 100% determinista, sin IA.

### Sub-vista Plantillas en Útiles

- Nueva sub-vista "Plantillas" dentro de Útiles (junto a las 10 sub-vistas existentes).
- Lista de plantillas con filtros por tipo (badges: Todas, Nota, Reporte, Evento, Comentario).
- Formulario crear/editar (\`PlantillaForm\`) con campos según tipo y panel de variables disponibles.
- Acciones: activar/desactivar, editar, duplicar, eliminar (con confirmación).

### TemplateSelector en formularios

- Nuevo componente \`TemplateSelector\` reutilizable: dropdown que carga plantillas del tipo indicado y aplica el contenido resuelto al formulario padre.
- Integrado en:
  - **NotesView**: aplica \`title\`, \`content\`, \`tags\` a la nota seleccionada.
  - **ReporteRapidoModal**: aplica \`texto\` y \`origen\` al reporte.
  - **EventModal**: aplica \`title\`, \`description\`, \`priority\`, \`status\`, \`tags\` al evento.
  - **ComentariosUI**: aplica \`texto\` al comentario.

### Integración con backup y sync

- Tabla \`templates\` incluida en \`DB_TABLES\` de \`backupService.js\` (se exporta/importa automáticamente con el backup completo).
- Nuevo evento de sincronización: \`SYNC_EVENTS.TEMPLATES_UPDATED\`.
- \`APP_DB_SCHEMA_VERSION\` actualizado a 6.

### Configuración

- Nueva sección "Plantillas" en Configuración (dentro de General) con documentación de variables disponibles.

### Tests

- 9 tests unitarios para \`resolveVariables\`: strings, objetos, variables por defecto, context personalizado, variables no reconocidas, input no válido.

### Versión y docs

- Versión 1.7.4, tag "Sistema de Plantillas".

---

## [1.7.3] - Calendario 2.0

### Creación y edición desde el calendario

- Click en un espacio vacío del calendario (mes, semana o día) abre el \`EventModal\` en modo creación con la fecha/hora pre-llenada según la posición clickeada. Botón "Nuevo evento" mantiene su comportamiento (crea con fecha de hoy).
- El \`EventModal\` acepta la prop \`initialData\` para pre-llenar \`startDate\`, \`startTime\` y \`endTime\` al crear un evento.

### Drag & Drop con reprogramación de Citas

- Al arrastrar un evento de tipo **CITA** a una nueva fecha/hora, se actualiza el campo \`cita\` del caso asociado (formato \`DD/MM - (HH:MM a HH:MM)\`) y \`syncCitaEvent()\` se encarga de sincronizar el evento calendario. Esto evita duplicaciones y mantiene la fuente de verdad en el campo \`cita\`.
- Los eventos manuales y de reprogramación se actualizan directamente (sin tocar el caso).
- Feedback: toast descriptivo ("Cita reprogramada: DD/MM - (HH:MM a HH:MM)" o "Evento movido").

### Filtros del calendario

- Nuevo componente \`MultiSelect\` reutilizable (\`src/components/common/MultiSelect.jsx\`): selector múltiple con dropdown, checkboxes, pills de selección y botón de limpieza. Diseño consistente con \`Select.jsx\` existente.
- Nueva barra \`CalendarFilters\` con 5 filtros multi-selección: **Estado**, **Prioridad**, **Aseguradora**, **Estudio** y **Tipo de evento**. Las opciones de aseguradora y estudio se calculan dinámicamente de los eventos cargados. Indicador de filtros activos con botón "Limpiar todos".
- \`filtrarEventos(events, filtros)\` aplica filtros AND entre dimensiones y OR dentro de cada dimensión. \`eventosFiltrados\` se memoiza en \`CalendarView\` para evitar recálculos innecesarios.

### Información enriquecida de eventos

- **Mes/Semana**: cada pill de evento ahora muestra badge de prioridad (B/M/A coloreado), hora de inicio, badge de tipo y nombre del caso asociado.
- **Día**: se agrega badge de prioridad junto al badge de tipo y título.
- Lista: ya mostraba información completa (prioridad, horario, contexto del caso).

### Bug fix: findExistingCitaEvent

- \`findExistingCitaEvent\` en \`citaAutoEvents.js\` ahora filtra eventos con \`status !== 'cancelled'\`. Previamente, un evento CITA cancelado por una reprogramación seguía siendo encontrado y actualizado por \`syncCitaEvent\`, lo que podía causar duplicados.

### Tests, versión y docs

- Nuevos tests \`MultiSelect.test.jsx\` (8 tests) y \`calendarFilters.test.js\` (9 tests) cubriendo renderizado, selección/deselección, limpieza, filtrado por cada dimensión, combinación de filtros y eventos sin caseContext.
- Bump a **1.7.3** en \`version.js\`, \`package.json\`, \`package-lock.json\` y \`README\`.

### Eliminación de Estadísticas Globales

- Se elimina la tarjeta \`GlobalStatsHeader\` de todas las pestañas del operador (Dashboard, Kanban, Tabla, Reportes). Esta función quedó obsoleta con la incorporación del Dashboard y la Pipeline Bar.

## [1.7.2] - Búsqueda Global y Navegación Contextual

### Búsqueda ampliada (Ctrl+K)

- La Búsqueda Global ahora indexa y busca también **Reportes** (entradas de \`reporteHistory\` de cada caso) e **Historial** (línea de actividad del caso, tabla \`case_history\`). Cada resultado muestra un **badge de tipo** con su color (CASO, NOTA, EVENTO, REPORTE, HISTORIAL, ASEGURADORA, ESTUDIO, CONDICIONAL).
- \`searchEngine.js\` incorpora \`flattenReportes(cases)\` y \`flattenHistorial(historialRows, cases)\`, índices Fuse propios (\`fuseReportes\`, \`fuseHistorial\`) y la devolución de \`reportes\`/\`historial\` en \`buscarGlobal\`. Indización 100% local y offline (Fuse.js + IndexedDB), sin IA; los índices se recalculan solo cuando cambian los datos.
- \`GlobalSearch\` carga el historial (\`case_history\`) al abrir y agrupa los resultados por tipo. La consulta vacía y las búsquedas de etiqueta (\`#\`) no generan resultados de reportes ni historial.

### Navegación contextual

- **Notas**: seleccionar una nota en la búsqueda abre el Bloc de notas con scroll automático hasta la nota elegida.
- **Eventos**: seleccionar un evento abre el calendario directamente en el **modal de edición del evento**, incluso si pertenece a otro mes (busca por \`getEvent(id)\` y reposiciona la vista).
- **Reportes/Historial**: navegan al caso correspondiente (modal de ver caso, donde se muestran su línea de tiempo y reportes).
- **Entidades** (aseguradora/estudio/condicional): navegan a la vista Útiles.

### Tests, versión y docs

- Suite extendida \`searchEngine.test.js\` con cobertura de \`flattenReportes\`, \`flattenHistorial\` y búsqueda de reportes/historial (22 tests totales en el archivo).
- Bump a **1.7.2** en \`version.js\`, \`package.json\`, \`package-lock.json\` y \`README\`.

## [1.7.1] - Pendientes y Acciones Rápidas

### Pendientes del día

- Nuevo motor determinístico \`getPendientesDelDia\` en \`core/alerts/attentionRules.js\`: genera pendientes del día mediante una tabla de reglas explícitas y verificables, sin IA ni análisis predictivo. Reutiliza el motor existente (vacío, casos sin actividad, eventos vencidos, reportes pendientes, próximos eventos) y deduplica por caso.
- Cada pendiente tiene prioridad calculada y documentada: **Alta** (caso sin información requerida, caso activo sin reportes, actividad vencida), **Media** (cita hoy, reprogramación pendiente, seguimiento sin actividad) y **Baja** (objetivo diario pendiente, caso activo sin estudio).
- La card \`CasosRelevantes\` se reemplaza por **\`PendientesCard\`**: lista plana con ícono por tipo, detalle y badge de prioridad (Alta=rojo/Media=amarillo/Baja=azul), máx. 8 items, ordenada por prioridad. Navega al caso (\`onVerCaso\`) o al evento (\`onNavigateToEvent\`); en el pendiente de tipo meta abre la vista de metas (\`onChangeView\`).

### Acciones rápidas

- Nueva card **\`AccionesRapidas\`** en Mi Jornada: grilla de 6 acciones (Nuevo caso, Reporte, Nota, Evento, Buscar, Exportar) reutilizando estados y modales existentes de App.jsx (CasoEditModal, ReporteRapidoModal, Bloc de notas, Calendario, GlobalSearch, CsvExportModal). Diseño responsive (3 columnas en móvil, 6 en ≥sm).
- En \`MiJornadaView\` se incorporan las dos cards nuevas (Pendientes en posición 4, Acciones Rápidas en posición 5) con props \`onNuevoCaso\`, \`onNuevoReporte\`, \`onNuevaNota\`, \`onNuevoEvento\`, \`onBuscar\`, \`onExportar\` y el objetivo diario (\`goals\`).

### Acción contextual "Reprogramar" en VerCasoModal

- El modal de ver caso incorpora la acción **Reprogramar** que abre \`ReporteRapidoModal\` con el caso preseleccionado y el estado inicial \`Reprogramado\` (\`estadoInicial\`), reutilizando el flujo 1.5.0 de reprogramación de citas.

### Tests, versión y docs

- Nueva suite \`src/core/alerts/pendientesDelDia.test.js\` (9 tests) cubriendo alta/media/baja, deduplicación y límite de 8 items.
- Bump a **1.7.1** en \`version.js\`, \`package.json\`, \`package-lock.json\` y \`README\`.

## [1.7.0] - Centro "Hoy" y Actividad Diaria

### Centro de actividad diaria en Mi Espacio

- La vista "Mi Jornada" de Mi Espacio pasa a ser el **centro "Hoy"**: un punto único que conecta citas, eventos, casos modificados, reportes, reprogramaciones, notas, seguimientos pendientes y la próxima actividad del día, en una línea temporal cronológica.
- Nueva card **Próxima actividad** (primer elemento, destacada): muestra el próximo compromiso del usuario a partir de la hora actual, priorizando citas sobre el resto de eventos, con badge de día (Hoy / Mañana / En X días). Toda la lógica es determinística (\`getProximaActividad\` en \`operatorMetrics.js\`), sin IA.
- Nueva **línea temporal cronológica** (card "Actividad de hoy"): unifica citas, eventos, reprogramaciones, casos modificados, reportes y notas del día en una sola vista vertical ordenada por hora (\`buildTodayTimeline\`). Cada item con ícono y color por tipo, y navegación al caso/evento mediante los modales existentes (\`onVerCaso\` / \`onNavigateToEvent\`).
- Nueva card **"Requieren tu atención"**: casos con seguimiento pendiente priorizados usando el motor determinístico existente \`getCasesNeedingAttention\` (sin reporte, sin estudio, sin actividad, evento vencido), con severidad danger/warning/info.

### Refactor y limpieza (FASE 1)

- Eliminado el componente legacy sin uso \`operator/components/TodaySummary.jsx\` (no importado en ningún lado, supersedido por \`MiJornadaView\`).
- \`MiJornadaView\` se reorganiza: se eliminan los sub-componentes inline \`TodayActivityCard\`, \`UpcomingCommitmentsCard\` y \`PendingFollowUpsCard\` (reemplazados por \`TimelineActividades\` y \`CasosRelevantes\`). El Insight Destacado se mantiene pero se reubica tras los objetivos.
- Nuevos componentes extraídos en \`operator/components/\`: \`ProximaActividad.jsx\`, \`TimelineActividades.jsx\` y \`CasosRelevantes.jsx\`.

### Helpers puros (FASE 2)

- \`getProximaActividad(events, now)\`: próxima actividad destacada, determinística y testeable.
- \`buildTodayTimeline(cases, events, notes, todayISO)\`: línea temporal cronológica del día, con colores por tipo.

### Tests (FASE 3)

- Nuevo archivo \`src/features/operator/todayCenter.test.js\` con cobertura de \`getProximaActividad\` y \`buildTodayTimeline\` (eventos, prioridad de citas, ordenado cronológico, deduplicación de reportes/casos, exclusión de notas de otros días).

### Versionado (FASE 4)

- Bump a **1.7.0** en \`package.json\`, \`package-lock.json\`, \`src/core/version.js\` y los tres README.

## [1.6.8] - Auditoría final, QA y estabilización

### Eliminación de código muerto (FASE 1)

- Eliminados 11 archivos sin uso en producción: \`common/Input.jsx\` (reemplazado por \`TextInput\`), \`common/EditableForm.jsx\` (+ su test), \`common/ShortcutsHelp.jsx\`, \`common/SelectorTema.jsx\`, \`common/ModoNoMolestar.jsx\`, \`common/BlocNotas.jsx\`, \`common/Card.jsx\`, \`common/NoteList.jsx\`, \`common/NoteCard.jsx\`, el hook \`hooks/useBlocNotas.js\` y toda la carpeta \`components/notes/\` (supersedida por \`features/notes/\`).

### Paleta de gráficos centralizada (FASE 2)

- Nuevos tokens CSS \`--chart-color-*\` en \`globals.css\` (cases, signed, contact, danger, warning, success, danger-light, conversion, muted, orange, rose, cursor + fondos de severidad).
- Migrados a los tokens: \`KPICards\`, \`ProvinceBars\`, \`TypeBars\`, \`StudyBars\`, \`StackedBars\`, \`WeeklyTrend\`, \`TimeMetrics\`, \`ConversionBars\`, \`AlertsPanel\`, \`InsightsPanel\`, \`CaseDistribution\` y \`computeMetrics\` (~70 valores hex/rgba).
- Corregida inconsistencia de paleta en \`computeMetrics\` (\`#FB923C\` → \`--chart-color-orange\`, alineado con los widgets).

### Reporte de errores consolidado (FASE 3)

- Los \`console.warn\`/\`console.error\` de flujos de producción en \`App.jsx\`, \`InlineEventForm\`, \`InlineNoteForm\`, \`caseHistory\`, \`CalendarContext\`, \`backupManager\` y \`typographyManager\` migran al sistema centralizado \`reportError()\` (con \`silent: true\` donde el usuario ya está notificado o la degradación es esperada).
- Se conservan los logs intencionales: \`TourContext\` (flujo esperado del tour), \`dbLifecycle\` (detalles de multipestaña) y el fallback de \`reportError\` mismo.

### Documentación actualizada (FASE 4)

- Tour interactivo: corregidos los contadores (13/14 → 17 pasos) en \`ComoUsarView\` y \`guideData\`.
- README: atajos \`Ctrl + 1-7\` → \`Ctrl + 1-5\` (coherente con \`AtajosTeclado\`); eliminadas referencias a componentes eliminados (\`ShortcutsHelp\`, \`EditableForm\`, \`components/notes/\`) en el árbol de estructura.
- \`EjemplosCasos\`: badge de tags migrado de \`text-[9px]\` a \`text-ds-xs\` (pendiente de 1.6.7).

### Versionado (FASE 5)

- Bump a **1.6.8** en \`package.json\`, \`package-lock.json\`, \`src/core/version.js\` y los tres README. \`PROJECT_CONTEXT.md\` actualizado (versión, baseline, historial y árbol de componentes).

### Verificación (FASE 6)

- Suite completa de tests (Vitest) y build de producción sin errores.

## [1.6.7] - Accesibilidad, Responsive y robustez

### Formularios accesibles (FASE 1)

- \`Field\`: asocia el \`<label>\` con su control mediante \`htmlFor\`/\`id\`, con id único generado con \`useId()\` (o \`id\` explícito opcional). Asociados los labels de \`EventModal\`, \`CsvExportModal\` y \`FeedbackForm\`; \`Select\` propaga \`id\`.
- \`Modal\` expone \`aria-labelledby\` hacia el título (id generado con \`useId()\`).

### Modales (FASE 2)

- \`CasoEditModal\`, \`VerCasoModal\` y \`ReporteRapidoModal\`: cierre con Escape y bloqueo de scroll de fondo, sin depender del setup global del wrapper \`Modal\`.

### Operables por teclado (FASE 3)

- Nuevo helper \`src/utils/a11y.js\` (\`onKeyActivate\`/\`accessibleClickProps\`): Enter/Espacio activan acciones en elementos no nativos.
- Aplicado en filas y encabezados ordenables de \`TablaView\`, celdas y chips de \`CalendarView\`, segmentos de \`PipelineBar\`, artículos de dashboard/notas/speechs, drop zone de \`CSVImporter\` (convertida en \`<label>\`) y resaltados de \`VerCasoModal\`.

### ARIA (FASE 4)

- Errores de formulario anunciados con \`role="alert"\` + \`aria-live\` (\`CasoEditModal\`, \`EditableForm\`, \`EventModal\`).
- Estado de controles con \`aria-pressed\` (prioridad del evento, estados de exportación CSV, toggles de exportación PDF, filtros de \`PipelineBar\`).
- Colapsables de \`VerCasoModal\` con \`aria-expanded\`; búsqueda global como \`role="dialog"\` + \`aria-modal\`.
- Tablas con \`aria-label\`, \`scope="col"\`, \`aria-sort\` y checkboxes con \`aria-label\`; botones de solo ícono con \`aria-label\`.

### Contraste (FASE 5)

- \`--text-muted\` ajustado para contraste: \`#B0B8C4\` en oscuro y \`#5B6370\` en claro; los textos sobre fondo accent usan \`--text-on-accent\`.

### Tipografía (FASE 6)

- Migrados los \`text-[9px]\` visibles a \`text-ds-xs\` (12px) y los \`fontSize\` inline sueltos a tokens del Design System (\`--font-size-ds-xs\`, \`--font-size-ds-sm\`, \`--fs-title\`).
- Se conservan los badges/pills decorativos y el calendario mensual denso para no romper el layout.

### Responsive y robustez (FASE 7 y 8)

- \`SmartTable\`: contenedor con \`overflow-x-auto\` (la tabla ya no se recorta en pantallas angostas) y empty state con \`EmptyState\` cuando no hay datos.
- Kanban: el selector de orden de columna gana área táctil mínima en \`@media (pointer: coarse)\`; \`.text-xs\` sube a \`0.7rem\` en pantallas ≤768px.
- \`ComentariosUI\`: evita renderizar "Invalid Date" con fechas inválidas.

### Tests de accesibilidad (FASE 9)

- Nueva suite \`src/test/a11y.test.jsx\` (15 tests): asociación Field label→input, Escape/ARIA del \`Modal\`, \`onKeyActivate\`, errores con \`aria-live\` y prioridad con \`aria-pressed\` en \`EventModal\`, empty state de \`SmartTable\`. Total de la suite: 506 tests.

## [1.6.6] - Optimización y rendimiento

### Persistencia y filtros (FASE 2)

- \`useStorage\`: guardado debounced 500ms (evita una escritura a localStorage por keystroke) con persistencia final al desmontar.
- \`FiltersContext\`: la búsqueda (\`searchQuery\`) se persiste con debounce de 300ms; el resto de los filtros (mes, año, día, vista) se siguen guardando de forma inmediata.

### Stores (FASE 3)

- \`Celebration\`: selectores granulares (\`active\`, \`message\`, \`pieces\`, \`dismiss\`) para no re-renderizar por cambios de otras claves del store.
- \`useAppStore\`: estabilidad de referencias en mutaciones frecuentes (\`updateCase\`, \`updateNote\`, \`updateEvent\`, \`addNote\`, \`addEvent\`). Si el dato resultante no cambió (misma referencia), el array no se recrea y los consumidores no se re-renderizan innecesariamente.

### Cálculos y consultas (FASE 5)

- \`CasoEditModal\`: chequeo de duplicado y datalists (aseguradoras y estudios) memoizados (solo se recalculan cuando cambian sus dependencias).
- \`CalendarView\`: un único \`caseMap\` (Map) reutilizado por todos los eventos (reemplaza el \`.find()\` lineal por evento), \`todayStr\` memoizado y orden/mapa de la vista lista memoizados.
- \`calendarService\`: \`checkUpcomingEvents\` ahora consulta solo los eventos de hoy por rango de fecha (antes leía la tabla completa cada 60s).
- \`metricsEngine\`: \`computeFunnel\` procesa el embudo en una sola pasada sobre los casos (pasadas O(n·m) → O(n)).

### Renderizado de listas (FASE 4)

- \`TablaView\`: fila extraída a \`TablaRow\` (React.memo); se memoizan el slice de la página, las columnas visibles y los callbacks de selección.
- \`KanbanView\`: columna extraída a \`KanbanColumn\` (React.memo); agrupación por estado y callbacks memoizados.
- \`NotificationCenter\`: item extraído a \`NotificationItem\` (React.memo) para no re-renderizar todas las notificaciones al cambiar una o el filtro.

### Carga bajo demanda (FASE 6)

- \`CaseTimeline\` (VerCasoModal), \`PdfExportModal\` (OperatorView) e \`IntegridadPanel\` (SystemLogs) ahora se cargan de forma perezosa (chunk separado) solo cuando se necesitan.

### Dashboard (FASE 8)

- Handlers estables (\`handleActivitySelect\`, \`handleNavigateToEvent\`) para los widgets; \`KPICards\`, \`InsightsPanel\`, \`ProximasAcciones\` y \`ActivityFeed\` memorizados.

### Perfilado (FASE 1)

- \`@welldone-software/why-did-you-render\` instalado como devDependency; \`src/wdyr.js\` (solo en desarrollo, conmutable por \`WDYR=0\`) vigila \`TablaRow\`, \`CasoCard\`, \`KanbanColumn\` y \`NotificationItem\`.

## [1.6.5] - Navegación fluida y coherente

### Header estable (FASE 1)

- Header multi-fila estabilizado: la franja de pestañas ya no se recalcula ni re-anima al cambiar de vista (eliminado el re-disparo de \`animate-stagger\`); las pestañas se desbordan con scroll horizontal sin romper línea (\`tab-strip\` + \`scrollbar-hide\`).
- Eliminado código muerto inalcanzable: vistas \`configuracion\` y \`como-usar\` fuera del arreglo de pestañas y su lazy import de \`ComoUsarView\`.

### Transiciones entre vistas (FASE 2)

- Nuevo \`useViewTransition\`: fondo crossfade (la vista anterior queda montada durante la transición y se desmonta al terminar), con preservación de la posición de scroll por vista y clases \`view-transition-enter\`/\`view-transition-exit\`.

### Modales y overlays unificados (FASE 3)

- Nuevo wrapper \`Modal.jsx\` + hook \`useModal\`: trampa de foco, cierre con Escape, bloqueo de scroll de fondo (ref-counted) y cierre por backdrop, con animación de entrada/salida unificada y prop \`zIndex\`.
- \`useDialogA11y\` ahora acepta \`onEscape\` y restaura el foco al desmontar.
- Migrados a comportamiento unificado: \`EventModal\` (wrapper \`<Modal>\`), \`NotificationCenter\` (Escape, foco, \`slide-out-right\`), \`ConfirmDialog\` (Escape, bloqueo de scroll, sin cierre por backdrop), \`ShortcutsHelp\` (Escape), \`CsvExportModal\`, \`PdfExportModal\` y \`MetricsConfigPanel\` (\`useModal\`).
- OverlayPanel: backdrop movido de \`z-toast\` a \`z-modal\` (escala de z-index unificada).
- Previews de importación de \`ConfiguracionView\` (CSV, utilidades, notas/calendario): cierre con Escape evitando doble-cierre con el overlay subyacente.

### Guardado con datos sin guardar (FASE 4)

- \`ReporteRapidoModal\`: al cerrar con datos sin guardar (texto, fecha o reprogramación pendiente) muestra un \`ConfirmDialog\` antes de descartar.

### Contexto preservado (FASE 5)

- Abrir un caso desde Calendario o Bloc de Notas mantiene el overlay subyacente abierto debajo de \`VerCasoModal\`.

### Animaciones (FASE 7)

- \`CasoEditModal\`: animaciones de entrada (\`fade-in\` backdrop + \`scale-in\` tarjeta). Respeto a \`prefers-reduced-motion\` ya existente.

### Tests de integración (FASE 9)

- \`src/test/modal.test.jsx\`: 8 tests del wrapper \`Modal\` (render, ARIA, backdrop, Escape, aria-label, z-index) con fake timers.
- \`src/hooks/useViewTransition.test.js\`: transición crossfade y preservación de scroll.

## [1.6.4] - Sistema centralizado de notificaciones y feedback

### Pipeline central único

- Toda notificación sigue ahora el flujo: Acción → Evento → Prioridad → Sistema de notificación → Centro / Toast / Sonido, a través de \`notificationManager\`. No se permiten implementaciones paralelas.
- Nuevo \`src/core/notifications/actionFeedback.js\`: catálogo de acciones de feedback (copiar, crear, guardar, eliminar, importar, exportar, restaurar, reprogramar, cancelar) con prioridad y tipo determinados, enrutadas por el pipeline central.
- Prioridades: BAJA (Centro, sin toast, sin sonido) · MEDIA (Centro + toast, sin sonido) · ALTA/GRAVE (Centro + toast + sonido), gobernadas por \`ruleEngine\` y configuración del usuario.

### Sistemas paralelos eliminados

- Eliminado \`src/utils/notifications.js\` (legacy \`NotificationService\`): tenía historial paralelo bajo \`app_notifications\`. \`CalendarContext\` y \`calendarService\` migrados a \`notificationManager\`.
- Eliminado \`src/components/common/Toast.jsx\` (muerto, 0 importaciones).
- \`useAppStore.addToast()\` corregido: enrutaba a \`ui.toasts\` que nunca se renderizaba (toasts invisibles). Ahora enruta al \`notificationStore\` central. Esto arregla \`alertsSystem\` y \`CSVImporter\`.
- Reemplazados los \`alert()\` del navegador (MapeoView, AseguradorasView, LesionesView, SpeechsView, ComoUsarView, exportPDF) por toasts internos.

### Deduplicación

- \`notifyAccion\` genera \`eventKey\` estable por acción+mensaje; combinado con la dedup del \`ruleEngine\` (ventana 2s) y del store (ventana 3s), una acción lógica genera una sola notificación.
- Sonidos centralizados en \`soundSystem\` (éxito/error/advertencia/importantes), respetando preferencias del usuario (notifSonido, volumen, por nivel).

### Tests

- \`src/core/notifications/feedback.test.js\`: 14 tests (mapeo de catálogo, pipeline BAJA/MEDIA/ALTA → centro/toast/sonido, deduplicación, manager inicializado, helpers de acción).

## [1.6.3] - Integridad de datos, Backup y Export/Import

### Unificación del sistema de datos

- Eliminado \`casesManager.js\` (muerto: 0 importaciones, solo \`caseHistory.js\` era la fuente real).
- Eliminado \`STORAGE_KEYS.CASES\` de constants.js (nunca era referenciado).
- \`deleteCase\` ahora ejecuta cascade delete: limpia \`notes.relatedCaseIds\`, \`events.relatedCaseIds\` y \`case_history\` antes de eliminar el caso.

### Backup fortalecido

- \`BACKUP_SCHEMA_VERSION\` subido a 3. Migración v0→v1→v2→v3 automática.
- Nueva tabla \`auto_backups\` incluida en exportación de backup.
- Restore de configuración ahora preserva claves conocidas (\`app_*\` + \`unprefixedInclude\`) para no perder datos de versiones más recientes que el backup importado.
- Post-migration checksum ahora recalcula y compara en lugar de omitir silenciosamente.
- Rollback usa \`unprefixedInclude\` en lugar de lista hardcodeada.

### CSV unificado

- Nueva fuente única: \`csvUtils.js\` consolida todas las funciones CSV (escapeCSV, sanitizeCSV, parseReportesString con soporte [origen], parseNotasVinculadas, parseAgendaVinculada, parseHistorialVinculada, etc.).
- \`parsers.js\` reescrito para importar desde csvUtils (elimina duplicación).
- \`importCases.js\` reescrito con opción \`mode: 'append' | 'replace'\` (default: append).
- CSVImporter actualizado para usar las nuevas funciones nombradas.
- Nuevas funciones de exportación independientes: \`exportNotesToCSV()\` y \`exportEventsToCSV()\` con headers propios, sanitización y soporte para arrays como parámetro.

### localStorageAdapter

- Expandido \`unprefixedInclude\` con 12 claves \`app_*\` que faltaban: app-theme, app-palette, app-estado-colors, app-typography-preset, app-font-size, app_ui_settings, app_notifications, app_notification_center, app_easter_egg_behavior, app-view-orders, app_integrity_log, app_integrity_last_check.
- \`isKnownKey\` en backupService ahora cubre tanto prefijados como unprefixedInclude.

### Tests

- 114 tests nuevos en 8 archivos:
  - Unitarios: sanitize.js (16), redact.js (15), dbLifecycle.js (4), localStorageAdapter.js (25)
  - Integración roundtrip: 12 tests (backup→restore, checksum, auto_backups, cascade delete, CSV modes)
  - Edge cases: 27 tests (backup corrupto, migración, CSV injection, parsers, import, restore parcial)

## [1.6.1] - Design System y Consistencia Visual Global

### Design Tokens centralizados

- Nuevos tokens CSS: \`--text-on-accent\` (reemplaza 46 ocurrencias de \`#14181F\` hardcodeado), \`--border-light\` (dark + light themes).
- \`themeTokens.js\`: expandido \`cssVarMap\` con \`textOnAccent\` y \`borderLight\`.
- \`tailwind.config.js\`: mapeo completo de CSS variables a Tailwind (\`colors\`, \`zIndex\`, \`borderRadius\`, \`spacing\`, \`height\`, \`fontSize\`, \`boxShadow\`, \`transitionDuration\`, \`transitionTimingFunction\`).

### Z-index centralizado

- Nueva escala semántica en \`tailwind.config.js\`: \`z-dropdown\` (10), \`z-sticky\` (30), \`z-modal\` (50), \`z-submodal\` (60), \`z-banner\` (70), \`z-alert\` (90), \`z-toast\` (100), \`z-notification\` (110), \`z-calendar-modal\` (200), \`z-search\` (300), \`z-tour\` (999).
- 29 archivos actualizados de valores hardcodeados (\`z-[100]\`, \`z-[60]\`, \`z-[999]\`, etc.) a clases semánticas Tailwind.

### Botones unificados

- Nuevas variantes \`positive\` (acciones de éxito, verde) y \`contextual\` (acciones neutrales) en \`Btn.jsx\` y \`globals.css\`.
- 46 reemplazos de \`#14181F\` → \`var(--color-text-on-accent)\` en 28 archivos.

### Pills estandarizadas

- 4 clases CSS nuevas: \`.pill-sm\` (10px), \`.pill-md\` (xs), \`.pill-lg\` (sm), \`.pill-compact\` (9px).
- \`Pill.jsx\` actualizado para usar clases estandarizadas.
- 36 reemplazos de pills inline en 15 archivos (MiJornadaView, VerCasoModal, CondicionalesView, OperatorView, etc.).

### Cards mejoradas

- \`Card.jsx\`: nuevas variantes \`accent\` (fondo de acento) y \`compact\` (padding reducido).

### Inputs y formularios

- \`Toggle.jsx\`: soporte \`disabled\` con cursor \`not-allowed\` y opacidad reducida.
- \`TextInput.jsx\`: eliminado focus ring duplicado que conflictuaba con \`input-optimized\`.

### Modales, animaciones y responsive

- Verificados como ya consistentes: OverlayPanel y ConfirmDialog usan patrones estándar (overlay \`animate-fade-in\`, contenido \`animate-scale-in\`).
- Touch targets (44px mínimo) y breakpoints responsive (768px, 480px) verificados.

## [1.6.2] - Consistencia funcional (skeletons y formulario de edición)

> **Contexto**: Este sprint fue planificado originalmente sin ejecutarse como versión
> independiente; sus otros objetivos (feedback centralizado, confirmaciones, estados vacíos,
> búsqueda/filtros, eliminación diferenciada) se absorbieron en 1.6.3/1.6.4/1.6.5. Aquí se
> documentan las áreas de consistencia que quedaron pendientes y que se completaron a posteriori.

### Skeletons de carga

- Nuevo componente \`src/components/common/Skeleton.jsx\` sobre el shimmer estandarizado
  \`.animate-skeleton\` (definido en \`globals.css\`).
- Variants: \`text\`, \`avatar\`/\`circle\`, \`button\`, \`card\`, \`list\` (con líneas), \`table\`.
- Subcomponentes \`SkeletonText\` (párrafo de líneas) y \`SkeletonTable\` (tabla simulada).
- Accesible: \`aria-hidden="true"\` (los skeletons son decorativos, no contenido).
- Integrado en \`NotesView.jsx\`: el estado de carga reemplaza el spinner único por un layout
  de skeleton (lista + editor) coherente con la vista final.

### Formulario de edición reutilizable

- Nuevo componente \`src/components/common/EditableForm.jsx\`: endpoint config-driven para
  crear/editar entidades con validación, errores, feedback y acciones Guardar/Cancelar
  consistentes.
- Campos soportados: texto, date, textarea, select, toggle y datalist.
- Validación configurable por prop \`validator\` (array o \`{ valid, errors }\`), errores
  externos vía \`externalErrors\`, y estado \`saving\`.
- Reutiliza los primitivos existentes (\`Field\`, \`TextInput\`, \`TextArea\`, \`Select\`, \`Toggle\`,
  \`Btn\`, \`BtnOutline\`) y el patrón de bloque de errores estandarizado de los modales.

### Tests

- \`Skeleton.test.jsx\`: 12 pruebas (variants, dimensiones, líneas, accesibilidad).
- \`EditableForm.test.jsx\`: 11 pruebas (render, validación, errores externos, cancelar,
  saving, footer).

## [1.6.0] - Auditoría Técnica Integral

### Auditoría de arquitectura

- Auditoría completa del codebase (~265 archivos, React 18, Zustand 5, Dexie 4, Tailwind 3, Vitest 4).
- Inventario de dependencias, configuración de build y estructura de proyecto.

### State management

- Mapeo de todos los stores Zustand (useAppStore, useNotificationStore, useOperatorStore, calendarStore, notesStore, useSettingsStore, useFeedbackStore, useSearchHistoryStore).
- Identificación de estado duplicado entre stores.

### Sistema de notificaciones

- Identificación de 3 sistemas paralelos: nuevo \`src/core/notifications/\` (deshabilitado), legacy \`NotificationService\` (activo), \`useAppStore.addToast()\` (directo).
- Documentación de impacto: sonidos no funcionan, notificaciones duplicadas, prioridad desordenada.

### God Component

- Documentación de \`App.jsx\` (~1642 líneas, 13+ useStorage, 14+ useState, 7+ useMemo) como punto de deuda técnica principal.

### Colores de estado

- Identificación de 3 fuentes incompatibles: \`constants.js\`, \`themeTokens.js\`, \`globals.css\` con valores diferentes para los mismos estados.

### Navegación

- Mapeo completo del sistema de navegación basado en estado (sin router), incluyendo loss de contexto en transiciones de vista.

### Backup/Export/Import

- Identificación de 3 sistemas paralelos con modelos de datos diferentes y funciones duplicadas (\`escapeCSV\`, \`parseCSVLine\`, etc.).

### Performance

- Documentación de issues: \`config\` como dependencia cascada, ConfiguracionView renderizado dos veces, memoización parcial.

### Plan de acción v1.6.1–1.6.8

- Plan detallado de 8 sprints para corrección de hallazgos: Design System (1.6.1), Consistencia funcional (1.6.2), Datos y persistencia (1.6.3), Notificaciones (1.6.4), Navegación y modals (1.6.5), Performance (1.6.6), Accesibilidad (1.6.7), QA final (1.6.8).

> **Nota sobre 1.6.2**: El sprint "Consistencia funcional" fue planificado pero no se publicó
> como versión independiente en su momento. Sus objetivos se absorbieron parcialmente en las
> versiones posteriores: 1.6.3 (integridad de datos y export/import), 1.6.4 (sistema
> centralizado de notificaciones y feedback) y 1.6.5 (navegación contextual, modales/overlays
> unificados y gestor de animaciones). Posteriormente se completaron las áreas que quedaron
> pendientes (formulario de edición reutilizable y skeletons) y se publicó la entrada 1.6.2
> consolidada más abajo.

## [1.5.1] - Configuración, Backup/Export/Import, Ayuda y Correcciones

### Configuración — Citas y Calendario

- Nueva pestaña **Citas y Calendario** dentro de Configuración → General con 4
  opciones: crear eventos automáticamente desde CITA, actualizar al modificar
  CITA, crear nueva cita al usar "Reprogramado" y mostrar información del caso
  en eventos vinculados.

### Calendario — Corrección de zona horaria

- Corregido el bug donde eventos aparecían en el día incorrecto para usuarios
  en zonas horarias con offset negativo (ej: Argentina UTC-3). Se reemplazó
  \`toISOString().slice(0, 10)\` por una función \`toLocalDateStr()\` que usa la
  hora local.

### Teléfono — Corrección de formato

- El botón de teléfono/WhatsApp ahora usa el número tal cual fue cargado, sin
  agregar automáticamente el prefijo \`+549\`. Se eliminó la normalización
  automática que afectaba números internacionales o mal formateados.

### Overlay — Corrección de superposición

- Los overlays (Speechs, Calendario, Notas) ahora usan React Portal para
  renderizar en \`document.body\`, escapando contexts de stacking que impedían
  que cubrieran correctamente el header.

### Modal del caso — Cambios

- **Título**: se eliminó "Perfil del Caso —", ahora muestra solo el nombre.
- **ProLegal**: se movió al título (click en el nombre abre búsqueda en
  Prolegal). Se eliminó el botón independiente del footer.
- **Herramientas**: se renombró de "Herramientas Relacionadas" a "Herramientas".

### Notificaciones — Deduplicación

- \`showToast\` ahora se rutea a través de \`NotificationManager\` en lugar de
  agregar directamente al store. Esto activa la deduplicación de 2 segundos,
  la agregación y el sistema de prioridades para todos los toasts.
- Se agregó sonido de confirmación al copiar teléfono.

### Entidades conectadas — Eliminación

- Se eliminó completamente el sistema de "Entidades conectadas" (EntityPanel),
  incluyendo componentes, estados, handlers y referencias. Se conservó
  \`entityRelations.js\` con \`getRelatedTools()\` para el modal del caso.

### Dashboard — Reprogramaciones

- Integración de métricas de reprogramaciones en las secciones de Resumen,
  Actividad y Mini-timeline del Dashboard.

### Mi Espacio — Ayuda

- Documentación actualizada de Mi Espacio en la sección "Acerca de Vistas".

### Glosario y Tour

- Nuevos términos: Reprogramación, Cita automática, Evento vinculado, Nota
  vinculada, Mi Jornada.
- Tour actualizado con pasos para Herramientas, Configuración de Citas y
  Reprogramaciones.

### Backup

- Los nuevos campos de configuración de Citas y Calendario se incluyen en
  backup, exportación e importación.

## [1.5.0] - Sistema de Citas, Eventos Vinculados y Notas de Caso

### Citas automáticas en el calendario

- El campo **CITA** de cada caso (\`DD/MM - (HH:MM a HH:MM)\`) ahora genera o
  sincroniza automáticamente un **evento de calendario** vinculado al caso y a la
  descentralización correspondiente. Es la única fuente de verdad del evento.
- La **identificación** del evento automático se apoya en \`caso + tipo "cita"\`,
  de modo que los guardados repetidos, ediciones de campos no relacionados,
  importaciones o restauraciones **nunca duplican** el evento: se actualiza en el
  lugar y, si el campo CITA se vacía, el evento automático se elimina.
- El **año** de una cita se resuelve con una regla única y centralizada
  (\`citaParser\`): se usa el año actual (o el de creación del caso); si la fecha
  quedó más de 30 días en el pasado, se asigna el año siguiente.
- La sincronización ocurre **solo en guardados intencionales** del caso (creación
  o edición desde el modal), nunca en inicializaciones, recargas o migraciones.
- El **color de los eventos** se toma ahora del estado del caso vinculado
  (\`getEstadoAccent\`); los eventos manuales conservan el color por prioridad.
- Los eventos se distinguen visualmente por **color + insignia de tipo**
  (\`[Cita]\`, \`[Reprog.]\`), porque dos eventos del mismo caso comparten color.

### Reprogramaciones

- Al registrar un reporte con estado **"Reprogramado"** se requiere indicar la
  nueva fecha y horario de la cita.
- Se crea un **evento de reprogramación** vinculado al caso, al reporte y al
  evento original de cita (que se **conserva marcado como cancelado**, no se
  borra).
- El campo CITA del caso se actualiza con la nueva fecha/horario elegidos.

### Notas y eventos vinculados desde el caso

- Los botones **Nota** y **Calendario** del modal de un caso ahora actúan como
  acciones contextuales: abren un **mini-formulario inline** para crear una nota o
  evento vinculado al caso al instante, con un enlace para abrir el editor o el
  calendario completo.
- Las notas y eventos creados desde un caso quedan **vinculados al caso**
  (\`relatedCaseIds\`) y muestran su contexto (caso, estado, ART, localidad).

### Historial

- La línea de tiempo del caso incorpora nuevos tipos de actividad: creación,
  actualización y eliminación automática de citas, y reprogramación de citas.

### Importación / respaldo

- Al **restaurar backups anteriores** a 1.5.0, los eventos existentes reciben el
  tipo seguro \`manual\` (no se tratan como automáticos). Los backups viejos no se
  invalidan.

## [1.4.8] - Auditoría y limpieza (correcciones de consistencia)

### Sincronización entre contextos

- Al **restablecer los valores por defecto** de la tipografía (botón de reset en
  la Vista Tipografía), el **selector de tamaño de fuente** ahora se sincroniza
  automáticamente y vuelve también a "Mediano", en lugar de mostrar un valor
  desactualizado. Se añadió un mecanismo de suscripción en \`typographyManager\`
  para que ambos contextos queden en fase.

### Consolidación de fuentes

- **Clásico** (preset por defecto) ahora usa solo **Montserrat** como familia:
  se eliminó "Open Sans" que estaba declarada pero sin uso real.
- Se unificó la construcción de la URL de Google Fonts en una única función
  (\`buildGoogleFontsURL\`) reutilizada por \`fontLoader\`; se eliminó la duplicación.
- Se cambió el **fallback por defecto** del token CSS \`--font-ui\` a fuentes
  genéricas del sistema (sin hacer referencia a Montserrat), para que los presets
  no-Montserrat no dependan de una fuente concreta durante la carga.
- Se eliminaron las importaciones locales de \`@fontsource/montserrat\` (los presets
  cargan sus familias desde Google Fonts) y la dependencia asociada del
  \`package.json\`.

### Limpieza de código

- Se eliminó el hook muerto \`hooks/useFontSize.js\`.
- Se eliminó la variable \`fontSize\` sin uso en \`AppContent\`.
- \`init()\` del \`typographyManager\` ahora registra una advertencia (\`console.warn\`)
  si falla la inicialización, en lugar de fallar en silencio.
- Se añadieron aclaraciones al changelog histórico (1.4.5) sobre el cambio de
  nombre del preset "Moderno" → "Clásico" en 1.4.7, para evitar información obsoleta.

### Verificaciones

- Tras revisar a fondo el código, dos hallazgos preliminares de la auditoría
  resultaron ser **falsos positivos** y no se modificaron: la etiqueta
  "Pequeño" ya tenía la tilde correctamente, y el color \`#14181F\` (texto sobre
  acento) es el token intencional usado de forma consistente en toda la app.

## [1.4.7] - Rediseño de Presets Tipográficos

### Nueva identidad visual de los 7 estilos

- Se rediseñaron por completo los 7 presets tipográficos de
  **Configuración → Apariencia → Tipografía** para que cada uno tenga una
  **personalidad visual claramente diferenciada** (antes eran demasiado
  similares entre sí). Al cambiar de preset, el cambio es inmediato y evidente.
- Los presets afectan **exclusivamente a la interfaz** de la aplicación.
- **Clásico** conserva la identidad tradicional original de AppSeguimiento
  (Montserrat) y es la opción conservadora por defecto.

### Los 7 estilos

1. **Clásico** — montserrat; tradicional, sobrio e institucional.
2. **Editorial** — Playfair Display + Source Serif 4; elegante, tipo revista.
3. **Retro / Humanista** — Bitter + Nunito; cálido y orgánico.
4. **Futurista** — Exo 2 + Rajdhani; geométrico y tecnológico.
5. **Monoespaciado / Terminal** — JetBrains Mono + Fira Code; interfaz completa
   en monoespaciado (números, fechas e IDs destacan).
6. **Experimental** — Fraunces + DM Sans + Space Mono; display variable de
   personalidad artística.
7. **Minimal / Moderno** — Inter + DM Serif Display + IBM Plex Mono; limpio y
   premium.

### Independencia del sistema

- El **selector de tamaño de fuente** se mantiene totalmente independiente:
  cambiar de preset no altera el tamaño elegido, y viceversa.
- **Persistencia** sin cambios de clave de localStorage; los usuarios con un
  preset guardado reciben automáticamente su equivalente rediseñado (mismos
  ids internos), sin reseteo ni configuración inválida.
- Aplicación **inmediata** sin recargar la app.

### Vista previa y PDFs

- Se mejoró la **vista previa** de cada preset: ahora muestra título, subtítulo,
  datos numéricos y elementos de interfaz en las fuentes reales del estilo.
- **Los PDF no se ven afectados**: siguen usando su tipografía independiente
  (Arial) sin importar el preset seleccionado.

## [1.4.6] - Búsqueda Externa Prolegal

### Nuevo acceso desde el modal del caso

- Nuevo botón **Prolegal** en la barra de acciones del modal del caso (junto a las
  acciones secundarias del caso, como Notas o Calendario). Al presionarlo abre una
  búsqueda externa en el sitio Prolegal.

### Funcionamiento

- Usa el **nombre del caso** como término de búsqueda, construyendo la URL:
  \`https://prolegal.com.ar/search?q=<nombre>\`.
- Codificación segura de URL (\`encodeURIComponent\`) que soporta espacios, tildes,
  Ñ, apóstrofes, caracteres especiales y nombres compuestos.
- Los **espacios múltiples** se normalizan únicamente para la URL de búsqueda
  (no se modifica el nombre almacenado en el caso).
- Apertura **externa** en una nueva pestaña/ventana, sin reemplazar AppSeguimiento
  ni perder el estado del modal. Se reutiliza la misma pestaña en búsquedas
  posteriores cuando el navegador lo permite.
- Si el caso no tiene un **nombre válido** (vacío, \`null\` o solo espacios), no se
  abre Prolegal y se muestra una notificación in-app clara.

### Alcance y privacidad

- Solo disponible desde el **modal del caso** en esta versión.
- **No** hay scraping, extracción de información ni sincronización de datos desde
  Prolegal. No se envían datos adicionales más allá del término de búsqueda
  (nombre del caso). No se registra información sensible adicional.

## [1.4.5] - Sistema de Tipografías y Personalización Visual

### Nueva sección Tipografía

- Nuevo tab **Configuración → Apariencia → Tipografía** como centro de todas las
  preferencias tipográficas de la aplicación.
- Se diferencia conceptualmente entre **Estilo tipográfico** (qué familias usa la
  app) y **Tamaño de fuente** (qué tan grande es la escala global). Ambas funcionan
  de forma independiente: cambiar una no modifica la otra.

### Sistema de presets tipográficos

- 7 estilos predefinidos (sin combinación manual de fuentes): **Moderno**, **Editorial**,
  **Geométrico**, **Corporativo**, **Suave**, **Compacto** y **Expresivo**.
  *(Nota 1.4.7: los nombres y fuentes de estos presets se rediseñaron; "Moderno" pasó a
  llamarse **Clásico**. Ver la entrada 1.4.7.)*
- Cada preset define los roles tipográficos (fuente de interfaz, de títulos y de
  métricas) y puede usar 1, 2 o 3 familias con fallbacks reales (sans-serif, serif,
  monospace).
- **Moderno** (Inter) es el preset por defecto y el más cercano al diseño anterior.
  *(En 1.4.7 este preset por defecto pasó a llamarse **Clásico** y adoptó Montserrat,
  la fuente original de la app, en lugar de Inter.)*
- Interfaz de selección por **tarjetas** con vista previa que usa las **fuentes reales**
  del preset (título, texto, métrica y elemento de interfaz), nombre, descripción y
  estado seleccionado.
- **Cambio instantáneo**: al seleccionar un estilo se aplica al momento, sin recargar
  la app, sin reiniciar stores ni cerrar Configuración. Feedback discreto vía el sistema
  global de notificaciones ("Estilo tipográfico actualizado"), sin sonido.

### Arquitectura tipográfica global

- Tokens centralizados \`--font-ui\`, \`--font-heading\` y \`--font-metric\` aplicados sobre
  el root por \`typographyManager\`, con \`--font-family\` heredando la fuente de interfaz.
  Ningún componente aplica fuentes hardcodeadas.
- Carga progresiva de fuentes: solo se descargan las familias del preset activo desde
  Google Fonts con \`font-display: swap\`, sin bloquear el render ni generar flashes.
- Funciona en tema claro y oscuro sin tocar colores, paletas ni estados.

### Tamaño de fuente

- El selector de **Tamaño de Fuente** (Pequeño / Mediano / Grande) se movió al nuevo tab
  Tipografía; se eliminó la ubicación anterior para no duplicarlo.
- Conserva y migra la preferencia existente del usuario (clave \`app-font-size\`).

### Persistencia

- El preset se persistió en localStorage (clave \`app-typography-preset\`) y se restaura
  al recargar o reabrir la app. Usuarios sin preferencia previa reciben **Moderno**
  *(hoy **Clásico** desde 1.4.7)*.
- Compatibilidad con backups: los archivos de backup anteriores (sin el nuevo campo)
  siguen siendo válidos y se aplica un valor por defecto seguro.

### Exportaciones PDF sin cambios tipográficos

- Las exportaciones PDF acuerpan su propio sistema tipográfico (Arial) y NO se ven
  afectadas por el preset: estable, compatible y legible para documentos.

## [1.3.5] - 2026-08-26

### Modal de Caso (VerCasoModal)

- Botones de copiar al portapapeles en Nombre y Teléfono del modal de detalle del caso. Feedback visual con icono Check y color success durante 1.5s.
- Nuevo hook reutilizable \`useClipboard\` (src/hooks/useClipboard.js) con manejo de timeout y errores.
- Unificación visual de las secciones collapsible: Comentarios, Notas, Eventos, Historial ahora comparten la misma estructura de botón (chevron primero, icono, texto con contador).
- Renombrado "Historial y seguimiento" a "Historial" para evitar confusión con el panel de Seguimiento.

### Navegación agrupada

- Tabs "Mi Espacio" y "Dashboard" agrupados visualmente con fondo sutil y separador vertical del resto de vistas (Tablero, Tabla, Reportes, Útiles).

### Exportación CSV de casos

- Nuevo modal \`CsvExportModal\` con filtros: Estado (pills multi-select), Fecha desde/hasta, Aseguradora, Estudio Jurídico, Localidad.
- Opciones de filtro generadas dinámicamente desde los datos existentes.
- Preview en tiempo real de cantidad de casos que serán exportados.
- Botón "Limpiar filtros" para resetear la selección.
- Nombre del archivo: \`AppSeguimiento_Casos_[Estado]_YYYY-MM-DD.csv\`.
- Botón "EXPORTAR" en la barra de acciones del Tablero (junto a Nuevo Reporte y Nuevo Caso), separador visual incluido.

### Exportación PDF de Mi Espacio

- Nuevo modal \`PdfExportModal\` con selección de secciones: Perfil, Jornada, Métricas, Objetivos semanales, Resumen.
- Select All / Deselect All para selección rápida.
- Genera documento HTML imprimible con el patrón existente de \`exportPDF.js\` (window.open + print).
- Botón "Exportar PDF" en el encabezado de Mi Espacio.

### Archivos nuevos

- \`src/hooks/useClipboard.js\` + \`useClipboard.test.js\` (6 tests)
- \`src/features/export/CsvExportModal.jsx\` + \`CsvExportModal.test.jsx\` (10 tests)
- \`src/features/operator/PdfExportModal.jsx\` + \`PdfExportModal.test.jsx\` (8 tests)

## [1.3.4] - 2026-08-26

### Sistema global de animaciones y respuesta visual

- Tokens de animación centralizados: duraciones (\`--duration-instant\` 75ms a \`--duration-slower\` 500ms) y curvas de easing (\`--ease-out\`, \`--ease-in\`, \`--ease-standard\`, \`--ease-bounce\`).
- Eliminados keyframes duplicados en \`index.html\` que entraban en conflicto con \`globals.css\`.
- Eliminada transición global \`* { transition: ... }\` que afectaba innecesariamente a todos los elementos del DOM.
- Nuevo sistema de transiciones por propiedad: \`transition-colors\`, \`transition-transform\`, \`transition-shadow\`, \`transition-opacity\`, \`transition-[width]\`, \`transition-[height]\` en lugar de \`transition-all\` (53 instancias corregidas).
- Soporte nativo de \`prefers-reduced-motion: reduce\` — la interfaz desactiva animaciones cuando el sistema operativo lo solicita.

### Botones

- Estados hover mejorados: \`filter: brightness()\` en lugar de \`opacity\` para colores más vivos.
- Sombras contextuales en hover (primary, danger, accent, outline-accent).
- Nuevo estado \`btn-loading\`: spinner CSS integrado sin desplazamiento del layout.
- Nuevo estado \`btn-success-flash\`: flash verde de confirmación 600ms tras acción exitosa.
- \`pointer-events: none\` y opacidad reducida en disabled (mejor que solo opacidad).
- \`Btn.jsx\` soporta \`loading\` prop y detecta promises en onClick para flash automático.

### Navegación entre vistas

- Cada vista envuelta en \`<div key="view-*" className="view-transition-enter">\` para transición de entrada suave al cambiar de pestaña.
- Animación \`fade-in\` sutil (180ms) al entrar, sin movimiento brusco.

### Tabs, pills, chips

- \`category-tab\` usa transiciones específicas (\`background-color\`, \`color\`, \`border-color\`, \`box-shadow\`) en lugar de \`transition: all\`.

### Modales y overlays

- \`OverlayPanel\`: backdrop con opacidad reducida (0.6), contenido con \`animate-scale-in\` (escala de 0.95), click outside para cerrar.
- \`ConfirmDialog\`: contenido con \`animate-scale-in\`, botones usan clases \`btn-base\` en lugar de estilos inline.
- Backdrop blur consistente en todos los overlays.

### Inputs y formularios

- \`input-optimized\` usa \`border-color\` + \`box-shadow\` + \`background-color\` con tokens de duración y easing.
- Nuevo estado \`input-error\` con borde rojo y sombra sutil.
- Nuevo estado \`input-success\` con borde verde.
- \`Input.jsx\` soporta prop \`error\` con texto animado (\`animate-fade-in\`).
- Focus ring consistente con \`box-shadow: 0 0 0 3px var(--ring)\`.

### Toggles

- \`Toggle.jsx\` anima \`background-color\` y \`left\` con tokens de duración y easing en lugar de \`transition: 0.3s\` genérico.

### Toasts

- \`Toast.jsx\` con entrada \`animate-toast-in\` y salida \`animate-toast-out\` secuencial (200ms de delay).
- Estado \`exiting\` para transición de salida antes de desmontar.
- Botón de cerrar con transición de color.

### Cards y widgets

- \`Card.jsx\` soporta prop \`interactive\` para cards clickeables con hover de sombra.
- Cards interactivas usan \`transition: box-shadow, border-color\` en lugar de \`transition-all\`.

### Empty states y skeletons

- \`EmptyState.jsx\` con \`animate-fade-in\` en el contenedor.
- Botón CTA usa clases \`btn-base btn-accent btn-sm\` en lugar de estilos inline.
- Nuevo \`.animate-skeleton\` con shimmer sutil (gradiente en \`var(--color-surface2)\`).
- Nuevo \`.animate-progress-bar\` para barra de progreso indeterminada.

### Acordeones

- \`HelpPanel.jsx\`: contenido expandible usa \`transition-[height,opacity]\` en lugar de \`transition-all\`.

### Tablas

- Filas interactivas con \`transition-colors\` en hover.
- Drag handles con \`transition-opacity transition-transform duration-150\`.

### Dashboard

- Barras de progreso animadas con \`transition-[width]\` en lugar de \`transition-all\`.
- Barras de gráficos animadas con \`transition-[height]\` o \`transition-[width]\`.
- KPI cards con \`transition-transform\` en hover.
- Pipeline bars con \`transition-[filter,opacity]\`.

### Configuración

- Categorías con \`transition-colors\`.
- Paleta de colores con \`transition-transform transition-opacity\`.
- Draggable items con \`transition-opacity transition-transform duration-150\`.

### Tour y ayuda

- Progreso del tour con \`transition-colors transition-[height]\`.
- Highlight con \`box-shadow\` usando tokens.
- Tooltip con \`opacity\` y \`transform\` usando tokens.

### Otros

- \`DayFilter.jsx\` transiciones inline con tokens en lugar de valores hardcodeados.
- \`OrigenBadge.jsx\` con \`transition-colors\`.
- \`BlocNotas.jsx\` cards con \`transition-shadow\`.
- Easter eggs ajustados a duraciones más cortas.
- \`PersonalizacionColores.jsx\` palette cards con \`transition-transform transition-opacity\`.

## [1.3.3] - 2026-08-25

### Funciones nuevas

- Capa central de integridad de datos (\`src/core/integrity/\`):
  - Validaciones estructuradas con niveles INFO / WARNING / ERROR / CRITICAL y resultado \`{valid, warnings, errors, recoverable, normalizedData}\`: los casos antiguos o incompletos se distinguen de los realmente inválidos.
  - Detección de referencias huérfanas (notas/eventos que apuntan a casos inexistentes) y de duplicados (técnicos por ID vs posibles por nombre+teléfono): se clasifican e informan, nunca se eliminan automáticamente.
- Recuperación de preferencias:
  - Las órdenes de secciones persistentes (Dashboard, Tablero, Tabla, Reportes, Útiles) ahora se validan al iniciar: los IDs obsoletos se descartan, las secciones nuevas se agregan al final y el orden válido existente se conserva (nunca se resetea toda la preferencia).
  - Reparación manual disponible en Diagnóstico > Integridad ("Restablecer orden de secciones"), con confirmación y alcance explicado.
- Protección de restauraciones e importaciones:
  - Una restauración que vaciaría una colección existente (ej.: backup sin casos contra 500 casos actuales) se bloquea como CRITICAL y solo procede con confirmación explícita.
  - Salvaguarda automática en Historial de backups (etiqueta "Seguridad") antes de escribir una restauración completa.
  - Restauración selectiva validada por bloque: un bloque inválido no arruina los demás; el resultado informa advertencias reales por sección.
- Importación más segura:
  - El preview del importador CSV clasifica filas: válidas, con advertencias, inválidas y duplicadas.
  - Resumen final real de la operación (importados / omitidos / rechazados / con advertencias) en lugar de un éxito genérico.
- No falsificación de fechas:
  - Una fecha irrecuperable ya no se reemplaza silenciosamente por la fecha actual: se conserva el valor original (o queda vacío si no existía) y se marca con advertencia para revisión.
- Diagnóstico > Integridad:
  - Panel con estado de configuración, último backup válido, verificación completa bajo demanda (huérfanos, duplicados, preferencias) y log rotativo de eventos de integridad (máximo 50 entradas).
  - Verificación ligera automática al iniciar la aplicación: nunca bloquea el arranque y solo advierte ante problemas CRITICAL.

### Notas técnicas

- Sin cambios de esquema ni migraciones nuevas; los backups antiguos siguen restaurándose igual (kind legacy \`seguimiento-art-backup\` incluido).
- La preservación tiene prioridad sobre la limpieza: ningún dato del usuario se corrige en silencio.

## [1.3.2] - 2026-08-25

### Funciones nuevas

- Capa de Insights y Analítica personal (pestaña Analítica del Dashboard):
  - Nuevo selector de período reutilizable: Hoy / Esta semana / Este mes / Últimos 7, 30 y 90 días. El período seleccionado se recuerda entre sesiones.
  - Resumen analítico del período con comparación contra el período anterior equivalente: casos, firmas, conversión (misma fórmula del Dashboard), promedio diario en días hábiles según la jornada configurada y mejor día.
  - Motor de insights determinístico (sin IA): reglas verificables organizadas por categoría (Productividad, Objetivos, Tendencia, Horarios, Aseguradoras, Estudios jurídicos, Actividad) con prioridad, título breve y detalle expandible "¿Por qué?" que muestra los datos comparados.
  - Tendencias semanales de firmas con detección de subida/bajada/estabilidad usando múltiples puntos temporales; nunca se concluye con menos de 4 semanas de datos.
  - Análisis por día de la semana respetando los días laborales de Mi Espacio, con muestra mínima obligatoria antes de declarar patrones.
  - Análisis horario en franjas de 2 horas construido solo a partir de timestamps confiables (creación de casos e interacciones); se omite si no hay muestra suficiente.
  - Rendimiento por aseguradora y estudio jurídico con evolución vs período anterior; no se destacan conclusiones con muestras pequeñas (<10 casos).
  - Integración con objetivos de Mi Jornada: ritmo necesario, proyección semanal estimada ("manteniendo tu ritmo actual podrías alcanzar…") y alerta de ritmo insuficiente.
- Insight destacado en Mi Jornada:
  - Un único insight de mayor prioridad con acceso directo "Ver análisis" a la pestaña Analítica.
  - Se puede desactivar desde Configuración > Sistema > Dashboard ("Insight destacado en Mi Jornada").
- Estados vacíos diferenciados: sin datos, datos insuficientes y sin cambios relevantes se comunican de forma explícita.

### Notas técnicas

- Los insights son derivados y no se persisten: siempre se recalculan desde los casos reales.
- Umbrales y tamaños mínimos de muestra centralizados en \`src/features/analytics/insightsConfig.js\`.
- Sin cambios de esquema de datos ni migraciones; backups existentes siguen funcionando sin alteraciones.

## [1.3.1] - 2026-08-25

### Funciones nuevas

- Historial y seguimiento de casos (Timeline):
  - Cada caso ahora cuenta con un historial cronológico de eventos relevantes: creación, edición, cambio de estado, cambio de estudio jurídico, cambio de aseguradora, firma registrada, nota agregada, evento de calendario vinculado, reporte agregado e interacción manual.
  - Los eventos se guardan en una nueva tabla \`case_history\` (IndexedDB) indexada por \`caseId\`; se cargan solo al abrir el detalle del caso.
  - Detección de cambios reales al guardar: si no hay cambios no se genera ningún evento ni se actualiza la última actividad. Cambios múltiples en una misma edición se agrupan en un único resumen comprensible.
  - Nueva vista Timeline en el detalle del caso: agrupación por día (Hoy / Ayer / fecha), orden más reciente primero, filtros compactos (Todos / Estados / Firmas / Notas / Interacciones / General) e íconos por tipo de evento.
- Resumen rápido del caso:
  - El detalle muestra última actividad, último cambio y próximo seguimiento (calculado desde los eventos de calendario vinculados; no se persisten valores derivados).
- Interacciones manuales:
  - Los comentarios del caso ahora admiten un tipo de interacción opcional (Llamada realizada, No atendió, Se envió información, Volver a llamar, Otro) que se registra en el historial sin duplicar datos: la interacción sigue siendo un comentario del caso.
- Última actividad:
  - Nueva propiedad \`lastActivityAt\` en casos, actualizada solo por actividad real (nunca por apertura o renderizado). Para casos previos se usa como fallback \`updatedAt\`.
- Detección de casos inactivos:
  - Utilitario base (\`caseHistory.getInactivityInfo\`) que informa "Sin actividad hace N días" en el detalle, ignorando estados cerrados (Firmo / No le interesa / No viable) y con umbral configurable (default 5 días).

### Persistencia

- Nueva versión de esquema \`CasesDB\` v3 (aditiva, no destructiva): agrega la tabla \`case_history\` sin modificar datos existentes; los casos antiguos siguen funcionando sin historial previo.
- Backups completos ahora incluyen el historial de casos. Los backups antiguos siguen restaurándose normalmente: si no contienen historial se aplica un valor por defecto seguro (historial vacío), sin inventar eventos.

## [1.2.5] - 2026-08-25

### Funciones nuevas

- Backup automático antes del cierre de jornada:
  - El sistema ahora calcula automáticamente el horario de cierre de la jornada configurado en Mi Espacio y ejecuta un backup completo 15 minutos antes.
  - Se envía una notificación importante con persistent alert informando al operador que el backup se realizó antes del cierre.
  - El backup de jornada se ejecuta una sola vez por jornada (se verifica con la clave \`backup-last-jornada-run\` en localStorage) y se resetea cuando cambia el día.
  - El intervalo de verificación es de 60 segundos para detectar el momento exacto del backup.

- Motor de migración de backups antiguos:
  - Nuevo módulo \`backupMigrator.js\` que detecta backups en formatos anteriores (v0 y v1) y los migra automáticamente al formato actual (v2) antes de restaurarlos.
  - La migración se ejecuta sobre una copia del backup (no destructivo) y valida la estructura resultante.
  - Compatible con backups que no incluían TRANSITO_SELECCION, TRABAJO_SELECCION o datos de Mi Espacio y Útiles.

### Correcciones

- Localidad con coma detectada como "Sin provincia":
  - Localidades con formato "Ciudad, Provincia" (por ejemplo "LA PLATA, BUENOS AIRES") ahora se analizan correctamente y extraen la provincia en lugar de mostrar "Sin provincia".
  - \`normalizarUbicacion()\` ahora procesa correctamente localidades con coma separando ciudad y provincia de forma segura.
  - \`provinciaDe()\` ahora usa el mismo normalizador que \`normalizarCasos\`, garantizando consistencia.

- Backup no guardaba datos de Mi Espacio:
  - Los datos de Mi Espacio (perfil, jornada, disponibilidad, metas, configuración del módulo) se almacenan directamente en localStorage sin el prefijo \`app_\`, por lo que el sistema de backup no los incluía.
  - Ahora \`localStorageAdapter.getAll()\` reconoce explícitamente las claves de Mi Espacio (\`userOperatorProfile\`, \`userOperatorAvailability\`, \`userOperatorGoals\`, \`userOperatorSettings\`) y las claves de productividad (\`userProductivitySettings\`, \`userGoals\`, \`userContextMemory\`) para incluirlas en los backups.
  - Las credenciales personales (\`userOperatorCredentials\`) siguen excluidas de backups por seguridad.
  - Se agregó verificación de \`backupExclude\` para claves con prefijo \`app_\` (antes solo se verificaba en claves sin prefijo).

- Backup de migración v1→v2 faltaba:
  - El motor de migración no tenía un paso de v1 a v2, por lo que backups de v1.2.1 (con \`version: 1\`) eran rechazados como inválidos.
  - Ahora la migración v1→v2 convierte el kind legacy \`"seguimiento-art-backup"\` a \`"appseguimiento-backup"\` y asegura que \`transito-seleccion-art-tracker\` exista.
  - Si el checksum no coincide después de la migración, se omite la verificación en vez de fallar (el checksum es del formato anterior).

- Eliminación global no borraba datos de Mi Espacio:
  - La función "Eliminar todos los datos" solo borraba claves hardcodeadas sin prefijo \`app_\`, dejando intactos perfil, disponibilidad, metas, configuración y productividad.
  - Ahora usa \`localStorageAdapter.clear()\` para eliminar todas las claves \`app_*\` y también elimina todas las claves sin prefijo de Mi Espacio, productividad, backups, conversaciones y tour.

### Mejoras

- Backups ahora incluyen TRANSITO_SELECCION (ya estaba en CONFIG_KEYS pero se verificó su inclusión).
- Configuración > Datos: muestra el horario de backup de jornada configurado y el badge "Jornada" en el historial de backups.
- Importación de backups antiguos muestra un toast informando que se migrarán automáticamente antes de restaurar.
- Exportación e importación de configuración y útiles preservan correctamente los valores con comas (usando comillas CSV).

### Fix visuales

- Útiles y Ayuda: botones de categoría/pestañas ahora son compactos (\`text-[11px]\`, \`flex-shrink: 0\`, \`whitespace-nowrap\`) y no se saltan de línea.
- Modal de Speechs: backdrop ahora cubre el viewport completo con \`z-[9999]\` y dimensiones explícitas para evitar que se quede detrás de otros elementos.

## [1.2.4] - 2026-08-24

### Correcciones

- Útiles → Condicionales: las filas de cada estudio se ordenan correctamente por Aseguradora y las columnas (Condición, Aseguradora, Observaciones, Acciones) quedan alineadas.
- Útiles → Speechs: se eliminó la edición duplicada en la tarjeta; ahora solo se edita desde el modal (ícono de lápiz).
- Útiles → Estudios Jurídicos: la celda de dirección muestra por defecto la primera dirección cargada y la tabla tiene columnas más legibles.

### Mejoras

- Útiles → Condicionales:
  - Los grupos por estudio quedan comprimidos por defecto, con botón para expandir/colapsar cada grupo o todos a la vez.
  - Al crear una condición se pueden cargar varios estudios y varias aseguradoras (Enter o +): se genera automáticamente una condición por cada combinación, omitiendo las que ya existen.
- Útiles → Objeciones: nueva portada alineada con Speechs — búsqueda en tiempo real, vista tarjetas/lista, orden alfabético A-Z/Z-A y tamaño de letra (se recuerda entre sesiones).
- Útiles → Aseguradoras: el listado de ART y Tránsito se muestra ordenado alfabéticamente sin alterar el orden guardado de los datos.
- Útiles → Tránsito: la selección de píldoras por aseguradora ahora se guarda y sobrevive a cambios de vista, recargas y se incluye en los backups.

## [1.2.3] - 2026-08-24

### Correcciones

- Mi Espacio: se eliminó el sonido que se reproducía automáticamente al entrar a la vista.

### Mejoras

- Mi Espacio:
  - Tarjeta de bienvenida más compacta y equilibrada: el estado del día pasa a la fila del título, el saludo ocupa una sola línea con la fecha a la derecha y los datos rápidos (jornada, meta, días efectivos) se agrupan en una tira compacta.
  - Mi disponibilidad: pestañas con contador de registros, resumen de períodos próximos al ingresar, edición de cada registro existente (botón lápiz) y estados vacíos con acción directa.
  - Accesos personales: tarjetas compactas con acciones visibles (ver, copiar, editar, eliminar), botón "Agregar acceso" siempre visible y contraseña visible solo cuando se solicita.

## [1.2.2] - 2026-08-24

### Funciones nuevas

- La aplicación pasa a llamarse **AppSeguimiento** en toda la interfaz, instalador PWA, backups y documentación.
- Importación rediseñada (Configuración → Avanzado → Importación):
  - Checklist de elementos importables (Casos CSV, Útiles JSON, Notas y Calendario JSON, Backup completo). Al desactivar uno, su botón de importación en General → Datos queda deshabilitado.
  - Casos CSV: mapeo de columnas (automático / preguntar / plantilla guardada), estrategia de duplicados (preguntar cada vez / omitir / actualizar existentes / crear duplicados), modo de importación (agregar a los existentes o reemplazar los meses presentes en el archivo) y validaciones configurables.
  - Útiles JSON: selección por categoría de qué se reemplaza al importar (pasos, tips, links, speechs, objeciones, ART, tránsito, lesiones, estudios, condicionales, etc.).
  - Notas y Calendario JSON: elegir si se importan notas, eventos y qué hacer con duplicados.
  - Backup completo: elegir qué restaurar por defecto (casos, notas, eventos, configuración), ajustable al confirmar cada restauración.
- Frecuencia de backup automático configurable en General → Datos: Manual, Diario, Semanal o Mensual.

### Mejoras

- Se conectaron todas las preferencias que estaban "sueltas" (el interruptor existía pero no tenía efecto):
  - Sugerencias inteligentes: ahora aparecen también en el widget de productividad del Dashboard.
  - Micro-interacciones: apaga las animaciones de felicitación y los sonidos de acción en toda la app.
  - Mostrar resumen de jornada y Mostrar ritmo necesario: ocultan esas secciones de Mi Espacio.
  - Recordatorios de jornada: aviso discreto cuando faltan 30 minutos para el cierre habitual.
  - Recordatorios de metas: aviso cuando estás cerca de cumplir la meta diaria.
  - Microinteracciones de objetivos: celebración al cumplir la meta diaria de casos.
- Configuración reorganizada: las secciones Sistema y Avanzado se unificaron en un solo grupo **Avanzado**; se quitó la pestaña "Operador" (los datos personales viven en Mi Espacio).
- El orden personalizado de pestañas/widgets del Dashboard, Tablero, Tabla, Reportes y Útiles ahora **se conserva al recargar la app**.
- Las vistas del Dashboard usan el color de acento del tema activo.
- El buscador global vuelve a leer la configuración cada vez que se abre (sin recargar).

### Correcciones

- Texto del recordatorio de backup apuntaba a una pantalla inexistente ("General > Perfil"); ahora referencia General → Datos.
- Texto de la sección Columnas sugería reordenar arrastrando, algo que la lista no permite.
- Se eliminó código muerto (PerfilView).

## [1.2.1] - 2026-08-20

### Mejoras

- Orden fijo de pestañas: **Mi Espacio | Dashboard | Tablero | Tabla | Reportes | Útiles**.
- La aplicación abre siempre en **Mi Espacio** con un mensaje de bienvenida destacado.
- Mi Espacio:
  - 10 saludos de bienvenida aleatorios (cambian cada día) que usan el día, la hora y el nombre corto del operador.
  - La pestaña "Mi Espacio" se resalta en todos los temas.
  - Interfaz visual de las secciones mejorada (tarjetas con icono, activo resaltado y escala sutil).
  - Mejor visibilidad de los Accesos Personales: tarjetas con borde de acento, campos resaltados y URLs clicables.
  - Si la meta diaria no se cumplió, 10 mensajes de aliento aleatorios (con día, hora y nombre corto) aparecen los últimos 15 minutos antes del cierre de la jornada.
- Metas corregidas:
  - La meta diaria muestra correctamente si se alcanzó el objetivo en casos y reportes.
  - La meta mensual se mide con las firmas (estados "Firmo") además de casos y reportes, con su propia meta configurable (por defecto 14 firmas).
  - Se corrigió el error \`perDay is not defined\` en Mis Metas.
- Dashboard:
  - La Meta Diaria y la Micro-analítica se muestran dentro de la pestaña Analítica (debajo de los gráficos) y son coherentes con el filtro de día seleccionado.
  - Los días configurados como no disponibles en Mi Espacio (inasistencias, vacaciones, feriados y días no laborables) se renderizan en el filtro de día y en las estadísticas, para no dejar espacios vacíos sin justificación.
- Útiles → Condicionales: se agrupan por estudio (un estudio puede tener varias condiciones con varias aseguradoras). Columnas: Estudio | Condición | Aseguradora | Observaciones. Ya no se requieren Tipo de ingreso ni Lesión.
- Útiles → Speechs: se editan directamente desde el modal, con su icono de lápiz y botón "Guardar cambios".
- Notas: ya no se autoguardan; se guardan con el botón "Guardar" (resaltado cuando hay cambios sin guardar).
- Respuestas visuales y sonoras en las funciones nuevas: sonido de bienvenida, sonido y aviso visual al cumplir la meta diaria, sonido al guardar notas, speechs y condicionales.

### Correcciones

- Error \`perDay is not defined\` en la sección "Mis Metas" de Mi Espacio (Referencia de GoalsSection).

## [1.2.0] - 2026-08-20

### Funciones nuevas

- **Mi Espacio** (pestaña nueva en el menú principal): centro personal del operador con:
  - Perfil: nombre, rol, empresa, localidad, contacto y jornada habitual (horario de inicio y fin, con soporte de jornadas que cruzan la medianoche) y días laborables configurables.
  - Resumen de la jornada: estado del día (en jornada, meta cumplida, jornada finalizada, no laborable, vacaciones, feriado, inasistencia), progreso de la meta diaria de casos y reportes, y ritmo necesario por día para alcanzar la meta mensual.
  - Disponibilidad: vacaciones (por rango de fechas con normalización de rangos invertidos), feriados, inasistencias y días no laborables personalizados. Los días efectivos del mes excluyen estas ausencias para los cálculos de productividad.
  - Metas: objetivo mensual de casos y reportes, además de la meta diaria. El progreso se calcula sobre los días efectivos (descontando vacaciones, feriados, inasistencias y días no laborables).
  - Accesos y credenciales personales (localmente en el dispositivo, nunca se exportan ni se incluyen en respaldos): usuarios, contraseñas, URLs y notas de acceso a sistemas del trabajo.
  - Sugerencias inteligentes personales: avisos de meta cercana, fin de jornada, vacaciones próximas y ritmo mensual necesario.
- El calendario ahora puede mostrar la disponibilidad personal (vacaciones, feriados, inasistencias y días no laborables) con un botón "Disponibilidad" en la barra de herramientas para mostrarla u ocultarla.
- Configuración → Productividad: nueva sección "Mi Espacio (personal)" con interruptores para mostrar resumen de jornada, ritmo necesario, disponibilidad en calendario, recordatorios de jornada y de metas, microinteracciones de objetivos y sugerencias inteligentes personales.
- La meta diaria de casos de la app ahora se lee de las metas del operador (con migración automática de la meta diaria previa de productividad).

### Correcciones

- \`isInRange\` normaliza rangos de vacaciones con fecha final anterior a la inicial (se trata como un único día).

## [1.1.2] - 2026-08-07

### Funciones nuevas

- Funciones de productividad personal (opcionales y configurables):
  - Memoria operativa (\`userContextMemory\`): registro de últimos casos vistos y botón "Continuar donde lo dejaste".
  - Objetivos personales: meta diaria configurable de casos cargados (por defecto 5) con barra de progreso y reseteo diario automático.
  - La meta de reportes diaria se calcula automáticamente según los casos cargados el día hábil anterior (ignora fines de semana y días sin casos).
  - Micro-analítica personal: seguimiento acumulativo de movimientos y cambios de estado diarios.
  - Plantilla de carga estructurada en Nuevo Caso: panel desplegable para pegar fichas con formato de lista específico (\`NOMBRE\`, \`TELEFONO\`, \`LOCALIDAD\`, \`ART\`, \`PROFESION\`, \`INGRESO\`, \`LESION\`, \`CITA\`, \`OBSERVACIONES\`, \`TAGS\`, \`COMENTARIOS\`) con ejemplo visible y parseo automático.
- Configuración de Productividad: nueva sección en Configuración para activar/desactivar individualmente memoria operativa, sugerencias inteligentes, objetivos, micro-analítica y micro-interacciones.

## [1.1.1] - 2026-08-06

### Funciones nuevas

- Ayuda y guías actualizadas.
  - Tour interactivo único y completo (13 pasos) que recorre todas las funciones
    y vistas en detalle: Dashboard con sus 6 pestañas, Tablero, Tabla, Reportes,
    Útiles, Búsqueda, Nuevo Caso, Carga de reporte, Calendario, Bloc de Notas,
    Configuración, Notificaciones y Ayuda.
  - El tour se inicia desde Ayuda → Tour interactivo y desde Cómo usar.
  - Se agregaron marcadores de tour a los botones de Calendario, Bloc de Notas y Ayuda.
  - "Acerca de Vistas" actualizado: vista previa de importación paginada, reparación
    de columnas CSV y detalle de las 6 pestañas del Dashboard (incluida Analítica).
  - FAQ ampliada: importación CSV, búsqueda con #etiqueta y @comentario, tour
    interactivo, personalización y alertas del Dashboard, y descarga de la guía.
  - Glosario ampliado: funnel de conversión, insight, alerta automática, búsqueda
    global, importación, vista previa y métricas configurables.
  - Guía de Usuario reescrita: Dashboard 2.0, importación CSV, búsqueda avanzada,
    atajos corregidos (Ctrl+1-5) y solución de problemas ampliada.

### Correcciones

- Botón "Imprimir / PDF" de la guía: no abría la ventana de impresión por la feature
  "noopener" de window.open (que según el spec devuelve null). Ahora se corta la
  relación con el opener manualmente y la ventana funciona.
- Se corrigió el texto literal "{APP_VERSION}" que aparecía en el pie de la guía
  impresa (ahora muestra el número de versión real).
- Se eliminó código muerto en Ayuda y Guías que referenciaba variables inexistentes.
- Atajos Ctrl+1-5 ahora cambian correctamente entre Dashboard, Tablero, Tabla,
  Reportes y Útiles (antes mapeaban a vistas inexistentes como "estadisticas").
- Los acordeones de "Acerca de Vistas" ahora arrancan plegados (antes abiertos).
- Se corrigió el toggle "Confirmaciones antes de acciones": respetaba el valor por
  defecto (desactivado) y ahora aplica a las eliminaciones de casos, notas, eventos
  y datos (si está apagado, las acciones se ejecutan directamente).
- Se corrigió el toggle "Confirmaciones" en Configuración → Sistema → UX, que
  aparecía activado por defecto de forma inconsistente con Ajustes Generales.

### Mejoras

- Las notificaciones ahora se muestran únicamente como toasts dentro de la
  aplicación. Se eliminaron las notificaciones de escritorio (API Notification)
  y el archivo de sonido externo /notification.mp3; los sonidos se generan con
  Web Audio API. Se quitó el canal "Escritorio" de Configuración → Notificaciones.
- Se agregó el Modo Bajo Consumo en Configuración → Sistema → UX: desactiva
  animaciones, microinteracciones y transiciones para priorizar el rendimiento.
- Las opciones de UX ahora se aplican globalmente: "Animaciones y transiciones"
  y "Microinteracciones" controlan las clases CSS de toda la aplicación.
- Nuevos sonidos de acción: crear caso, guardar, eliminar, copiar al portapapeles
  y completar el tour (sonidos cortos generados por Web Audio API).
- Microinteracciones en botones: efecto de presión (press) al hacer clic.
- Scroll-chaining corregido: los modales y overlays contienen su scroll y no
  propagan el desplazamiento al fondo de la página.
- Configuración reorganizada: General | Apariencia | Notificaciones | Búsqueda |
  Sistema | Avanzado.
- Felicitaciones con confeti y sonido al mover o cargar un caso a "Firmo" o
  "Pendiente", y al alcanzar el Logro de Objetivos del mes (14 firmas).
- Unificación del sistema de notificaciones: los toasts y la tarjeta de celebración
  se apilan en una sola columna inferior derecha para evitar superposiciones.
- Animación de deslizamiento horizontal para todas las notificaciones: entrada de
  derecha a izquierda y salida de izquierda a derecha.
- Sonido sutil de deslizamiento (ramp de frecuencia corta) al aparecer notificaciones.
- Los sonidos de acción ahora también se aplican al cargar/editar/eliminar
  reportes, comentarios y etiquetas, y a las eliminaciones de Configuración
  (casos por mes, notas, eventos, backups y todos los datos).
- Bloqueo de scroll de fondo corregido en overlays de pantalla completa
  (Configuración, Ayuda/Cómo usar, Búsqueda Global, Búsqueda de Notas y Centro
  de Notificaciones): ahora bloquea html + body con un contador que soporta
  varios overlays abiertos a la vez.

### Funciones nuevas

- Importación CSV robusta con reparación de columnas.
  - Nuevo parser compartido (\`src/utils/csvParse.js\`) que respeta comillas, comillas
    escapadas (\`""\`) y saltos de línea dentro de campos, y normaliza finales de línea
    (CRLF/CR/LF) y BOM.
  - Si una fila trae más celdas que columnas (por ejemplo, textos con comas "peladas"
    sin comillas, típico de CSVs re-editados en Excel o exportados por otros sistemas),
    el excedente se fusiona en la última columna conservando los datos en lugar de
    desplazar las columnas.
  - El mismo parser se usa en la Vista previa de importación, en el Asistente de
    importación (CSV) y en la importación directa desde la copia de seguridad.
  - Se eliminó el importador CSV obsoleto de \`ExportarExcel\` que cortaba los campos con
    \`split(",")\` y no soportaba comillas.
- Vista previa de importación con paginación y scroll persistente.
  - La tabla de la vista previa de casos ahora muestra 50 casos por página con
    controles Anterior / Siguiente para revisar archivos con muchos casos.
  - La vista previa de importación de Útiles (configuración) muestra los valores de
    forma legible: arreglos y objetos se resumen con conteos y fragmentos JSON en vez
    de mostrar "[object Object]".
  - En ambas vistas previas las barras de desplazamiento horizontal y vertical son
    estables y siempre visibles cuando hace falta (gutter reservado con
    \`scrollbar-gutter: stable\`), incluso con tablas anchas.
- Documentación en Ayuda y Guías más accesible.
  - La vista de documentos ahora usa pestañas accesibles (tablist/tab/tabpanel) con
    estado seleccionado, navegación por flechas y roving tabindex.
  - El README se muestra por defecto en lugar de un estado vacío.
  - Se eliminó el documento LICENSE.md (Licencia MIT) de la documentación de usuario
    y el mensaje "Selecciona un documento para ver su contenido".
  - El contenido tiene scroll vertical/horizontal estable y reserva de gutter.

### Funciones nuevas

- Sistema de easter eggs visuales basado en el uso real de la app.
  - Detecta patrones de comportamiento del operador (cambios de filtro, movimientos de
    casos en el tablero, análisis con drill-down, edición de casos, navegación entre
    vistas, sesión larga o inactividad) y muestra mensajes breves con iconos.
  - Son 20 easter eggs distintos con niveles sutil / normal / notable; cada uno se
    dispara una sola vez por sesión y dura unos 4 segundos, sin bloquear el trabajo.
  - Se pueden activar o desactivar desde Configuración → Apariencia → "Efectos visuales
    y easter eggs" (guardado en \`app_ui_settings\`). Requieren el flag de build
    \`REACT_APP_EASTER_EGGS=true\`.

### Funciones nuevas

- Búsqueda por etiquetas (\`#\`) y comentarios (\`@\`).
  - El motor de búsqueda indexa las etiquetas de casos, notas y eventos y la primera
    palabra de los comentarios de los casos.
  - Para buscar por etiqueta escribí \`#etiqueta\` (por ejemplo \`#amable\` o \`#desconfiado\`):
    se muestran solo los casos, notas y eventos con esa etiqueta.
  - Para buscar por comentario escribí \`@texto\` (por ejemplo \`@Desconfiada con la
    virtualidad\`): se muestran los casos cuyo comentario empieza con ese texto.
  - La barra de búsqueda del header y la Búsqueda Global (Ctrl+K) ahora comparten el
    mismo motor y la misma lógica, tanto para texto libre como para \`#\` y \`@\`.
  - Las etiquetas también se ven como pills en las tarjetas, modales, listas,
    calendario y en los resultados de búsqueda, con el prefijo \`#\`.

- Etiquetas en el calendario.
  - Los eventos del calendario ahora admiten etiquetas (\`#\`), se muestran como pills en la
    lista de eventos y son buscables desde el buscador.

- Estadísticas sin fines de semana.
  - La serie "Evolución últimos 30 días" ignora sábados y domingos (días hábiles).
  - El gráfico agrega separadores por semana (S1, S2, …) para identificar a qué semana
    pertenece cada pico; el tooltip indica el número de semana.

### Correcciones

- Fechas de casos importados por CSV ya no caen en 2001.
  - Al importar un CSV, la columna "Fecha" podía llegar en formato \`DD/MM/YYYY\` o \`DD/MM\`
    (formato argentino). JavaScript interpreta esas cadenas en formato estadounidense
    (\`MM/DD\`), por lo que "15/07/2026" se volvía inválida y "07/08" se convertía en
    julio de 2001.
  - Ahora el importador normaliza las fechas a ISO (\`YYYY-MM-DD\`): "15/07/2026" queda como
    \`2026-07-15\` y "07/08" como \`08/07\` del año en curso. Lo mismo aplica a \`fechaFirma\`.
  - Los filtros y las estadísticas (mes, día, evolución de los últimos 30 días, casos
    vencidos, tiempo promedio a firma) también corrigen fechas viejas ya guardadas en
    formato \`DD/MM/YYYY\` o \`DD/MM\`: las leen correctamente en vez de tratarlas como 2001.
  - La normalización cubre las tres vías de importación (Importar CSV de la vista de
    importación, backups y restauración de casos).

### Correcciones de interfaz y usabilidad

- Tooltips de los gráficos en modo oscuro (Analítica).
  - Los gráficos "Casos por provincia" y "Casos por estudio" mostraban el tooltip con
    el texto en color negro (ilegible en tema oscuro) y repetían el nombre del grupo dos
    veces. Ahora el tooltip usa los colores del tema y muestra el dato una sola vez.
- Actividad reciente limitada.
  - La lista "Actividad reciente" mostraba todos los movimientos; ahora muestra los
    últimos 5 con un botón "Ver todo" para desplegar el resto.
- Tarjetas de Performance y Tiempo (Rendimiento).
  - Muestran el valor correcto (con la unidad, por ejemplo "días") y una descripción de
    la estadística oculta detrás de un botón de información dentro de cada tarjeta.
  - "Tiempo promedio a firma" ahora usa la fecha de firma real (o el último reporte) en
    lugar de la fecha de hoy, y "Tiempo sin actividad" normaliza las fechas \`DD/MM\`.
- Título duplicado en Logro de Objetivos.
  - Se eliminó el título repetido que se veía en el widget del dashboard.
- Filtro de tarjetas consistente en el Dashboard.
  - Todas las tarjetas de métricas de todas las pestañas (Resumen, Rendimiento,
    Geografía y Estudios) aplican el mismo filtro/drill-down que las tarjetas de
    Analítica, y las pestañas mantienen un orden consistente (tarjetas primero).
- Tarjeta "incluido por reporte" en el Tablero.
  - El borde punteado ya no "popa" al pasar el mouse: el hover es más sutil y coherente
    con el tema.
- Bordes de color del modal de caso en tema claro.
  - El modal de detalle muestra correctamente el borde de color del estado (con sombra
    del tema) también en tema claro.
- Headers de modales rediseñados.
  - "Nuevo caso", "Editar caso" y "Cargar reporte" tienen un header acorde al tema (sin
    fondo de color fijo), título más grande y la pill del estado bien visible.
- Editar/eliminar reportes desde "Cargar reporte".
  - El modal de reporte rápido permite editar o eliminar los reportes existentes además
    de cargar uno nuevo.
- Selector de día multi-selección.
  - El filtro "Día" permite elegir varios días a la vez y solo muestra los días que
    tienen casos en el mes seleccionado (los vacíos no se muestran). Tiene el mismo alto
    que el filtro de mes, sin barra de desplazamiento, y un botón "Todos" para limpiar la
    selección.
  - Al seleccionar un día, los demás días con casos siguen visibles para poder combinar
    varios (ya no desaparecen las demás opciones).

### Mejoras de Analítica y Dashboard

- Dashboard reorganizado.
  - La pestaña Analítica se enfoca solo en gráficos y tarjetas: KPIs, insights,
    distribución por estado y categoría, evolución de 30 días, provincias, estudios,
    tipo de ingreso, el funnel de conversión y la actividad de los últimos 7 días.
  - El funnel de conversión y la actividad semanal son exclusivos de Analítica.
  - Las alertas, la actividad reciente y los últimos casos se muestran en la pestaña
    Resumen.
- Nuevos gráficos en Analítica.
  - "Distribución por categoría" (activos, firmados, perdidos y sin reporte).
  - "Casos por tipo de ingreso".
  - "Evolución semanal": casos, firmas y tasa de conversión agregados por semana de los
    últimos 30 días hábiles.
  - "Casos por aseguradora" y "Casos por localidad": barras apiladas con el desglose por
    categoría del pipeline (firmados, en contacto, pendientes y perdidos).
  - "Conversión por estudio": compara la tasa de conversión de cada estudio jurídico con
    colores según el nivel (verde, ámbar o rojo).
- Gráficos con descripción y mejor legibilidad.
  - Todos los gráficos de Analítica tienen un botón de información que muestra una breve
    descripción de la estadística, con el mismo patrón que las tarjetas de métricas.
  - Los gráficos se ven mejor en tema claro y oscuro: colores, tooltips y fondos de hover
    adaptados al tema.
- Documentos sin asteriscos de negrita.
  - README, CHANGELOG y LICENCIA dejan de usar asteriscos para remarcar texto: al
    mostrarse en texto plano dentro de la app, los asteriscos se veían como caracteres
    sueltos.

## [1.1.0] - 2026-08-05

### Funciones nuevas

- Condicionales de Estudios Jurídicos.
  - Nueva sección en Útiles que registra qué estudios no toman todas las aseguradoras
    o las toman con condiciones específicas de ingreso y lesión.
  - Cada condición se asocia a un estudio y una aseguradora, con tipo de ingreso, lesión
    y observación opcionales, y se clasifica como "No toma" o "Con condiciones".
  - Búsqueda por estudio, aseguradora, lesión u observación, y filtro por tipo de condición.

- Estudios Jurídicos rediseñado.
  - Se agregó el campo Dirección con un desplegable: cada estudio puede tener
    varias direcciones (una por sucursal/ciudad) y el operador puede visualizarlas todas,
    agregar nuevas, editarlas o eliminarlas.
  - Carga Prolegal y Entrevistador se eliminaron de "Estudios Jurídicos": esos campos
    ahora son exclusivos de la vista Prolegal.

- Vista Prolegal simplificada.
  - La vista Prolegal muestra una lista con tres columnas: Estudio Jurídico,
    Carga Prolegal y Entrevistador, con opción de agregar y eliminar estudios.
  - Se quitaron las tarjetas, sucursales, localidades y direcciones de esta vista.

- Etiquetas legibles.
  - Las etiquetas del modal de edición de caso se muestran como texto plano (ya no como
    pills), para una mejor visualización.

- Configuración Avanzada.
  - Nuevo grupo "Avanzado" en Configuración con: Dashboard, Estados de Caso,
    Tipos de Ingreso e Importación.
  - Estados de Caso configurables con nombre, color y peso. El peso se usa para
    corregir las estadísticas: un estado con peso 0 no suma en los totales del dashboard.
  - Tipos de Ingreso editables: se agregan, renombran o eliminan las categorías
    disponibles al cargar un caso.

- Casos en el mes del último reporte.
  - Un caso aparece en un mes si se creó en ese mes o si su último reporte fue en ese mes.
  - Los meses disponibles consideran también los reportes.
  - En el tablero (Kanban) y en Reportes, los casos que aparecen por su último reporte se
    marcan con un borde punteado y la etiqueta "por reporte".

### Correcciones

- Estadísticas y gráficos del Dashboard corregidos.
  - Las métricas del tablero analítico ahora respetan los estados y categorías configurados
    (colores y clasificaciones personalizadas) y usan el peso de cada estado en los
    totales ponderados.
  - El funnel de conversión ya no usa nombres de estado fijos; deriva las etapas de las
    categorías configuradas.
  - La distinción entre meses con actividad se conserva al pasar por los filtros globales.

- Evolución últimos 30 días corregida.
  - El gráfico ahora lee las firmas y las cuenta el día en que se cargó el reporte de la
    firma (último reporte del caso). Si el caso no tiene reporte, usa la fecha de firma.
  - Antes solo usaba \`fechaFirma\`, que suele estar vacía cuando la firma se registra cargando
    un reporte, por lo que la línea de firmas salía en cero y el gráfico era incorrecto.

### Exportación / Importación

- Los backups y la exportación/importación de configuración incluyen automáticamente las
  nuevas condicionales, los estados con peso y los tipos de ingreso.

## [1.0.4] - 2026-08-03

### Correcciones

- Filtros de mes y día unificados entre el Dashboard y las demás vistas.
  - El Dashboard (Analítica) usaba su propio filtro de mes/día, con propiedades y
    comportamiento distintos al resto de la app (Kanban, Tabla y Reportes).
  - Ahora el Dashboard usa el mismo filtro global de mes y día que las demás vistas:
    mismas opciones ("Todos los meses" o un mes específico), mismo selector de día,
    mismas reglas de filtrado y mismo estado compartido. Al cambiar el mes o el día en
    el Dashboard, se refleja en las demás vistas (y viceversa), y el total de casos
    coincide en todas ellas.

## [1.0.3] - 2026-08-03

### Correcciones

- Versión de caché del service worker (PWA) actualizada.
  - La caché del service worker quedaba fija entre versiones, por lo que la app instalada
    como PWA podía seguir sirviendo archivos viejos (por ejemplo, documentación
    desactualizada) aunque se hubiera publicado una versión nueva.
  - Al cambiar el nombre de la caché, la PWA instalada detecta la actualización, precarga
    los archivos nuevos y elimina las cachés antiguas al activarse.

## [1.0.2] - 2026-08-03

### Correcciones

- La vista de Documentación siempre muestra los archivos de \`src/docs\`.
  - La documentación (README.md, CHANGELOG.md y LICENSE.md) se integra a la aplicación
    directamente desde \`src/docs\` al compilar, en lugar de copias duplicadas que podían
    quedar desactualizadas.
  - Un script (\`scripts/build-docs.js\`) genera los contenidos en cada \`npm start\` y
    \`npm run build\`, de modo que la interfaz refleja siempre la última versión de los
    documentos. Se eliminó la dependencia de la red (fetch) para mostrarlos.

## [1.0.1] - 2026-08-03

### Correcciones

- Corrección del sistema de backups
  - La restauración de un backup completo ya no se pierde al recargar la app: antes, el
    estado de la aplicación en memoria sobrescribía los datos recién restaurados (pasaba
    tanto en la restauración manual desde archivo como en el historial de backups
    automáticos). Ahora la restauración es consistente y conserva los datos del respaldo.
  - Al restaurar un backup se eliminan correctamente las claves de configuración viejas
    que no forman parte del respaldo, sin dejar restos de versiones previas.
  - Importar la configuración desde \`configuracion_derivaciones_*.json\` ya no rompe los
    campos de configuración: los valores faltantes se completan con los valores por defecto.
  - Se agregaron tests de regresión para la exportación/importación de backups y el merge
    de configuración.

## [1.0.0] - 2026-08-03

### Release principal

Primera versión estable de la nueva base. Reúne todas las funciones de la aplicación.

### Gestión de casos

- Crear, editar, eliminar y duplicar casos con validación de datos obligatorios.
- Deshacer la última acción (crear, editar, eliminar, cambiar estado, cargar reporte).
- Búsqueda en tiempo real por nombre, teléfono, localidad y aseguradora.
- Filtros por mes, día, estado y categorías (activos, pendientes, hoy, firmados, perdidos).
- Estados de caso configurables con colores personalizados por estado.
- Ver caso completo con historial de reportes, comentarios, notas y agenda vinculadas.

### Vista Kanban

- Tablero con columnas por estado y arrastre de tarjetas entre estados.
- Pipeline visual de conversión y tarjetas con datos clave del caso.

### Vista Tabla

- Tabla con columnas personalizables, ordenamiento y paginación configurable.
- Selección múltiple y exportación de casos seleccionados en PDF.

### Reportes

- Carga de reportes rápida y plantillas de reportes configurables.
- Historial completo de reportes por caso con exportación a PDF.
- Logro de objetivos: seguimiento de 14 firmas por mes.

### Estadísticas y Dashboard

- KPIs (total, activos, firmados, sin reporte, no viables) con tarjetas configurables.
- Funnel de conversión, gráfico de actividad semanal y distribución por estado.
- Análisis por geografía (provincias), estudios jurídicos y estados.
- Mapa de casos por localidad, tareas del día y últimos casos agregados.
- Widgets personalizables (actividad, eventos, sin reporte, notas, resumen) e insights automáticos.

### Notas

- Bloc de Notas con editor de texto enriquecido.
- Historial de versiones por nota y búsqueda en notas.
- Notas vinculadas a casos con navegación directa.

### Calendario

- Calendario de citas y eventos con creación desde el caso o desde una nota.
- Vistas y filtros por fecha, eventos vinculados a casos.

### Útiles de trabajo

- Speechs: guiones predefinidos para llamadas con copia al portapapeles.
- Objeciones: respuestas para objeciones comunes.
- Conversaciones Sugeridas: plantillas por categoría con variables ({OPERADOR}, {NOMBRE}, {HORARIO}).
- Aseguradoras: gestión de ART y Tránsito.
- Lesiones: categorización por tipo (Accidente Laboral, Enfermedad Profesional, No Viable).
- Pasos a Seguir: protocolo de trabajo editable.
- Tips para llamados y Links útiles de referencia.
- Estudios Jurídicos: mapeo por localidad con filtros y observaciones de tránsito.

### Importación y exportación

- Importador inteligente de CSV con mapeo de columnas, detección de duplicados y vista previa.
- Exportar/Importar configuración y útiles en un solo archivo JSON.
- Exportar notas y calendario en JSON.
- Exportar casos en PDF (individuales o seleccionados).

### Sistema de respaldo

- Backup completo en JSON con verificación de integridad (checksum) e importación
  atómica con rollback ante errores.
- Backup automático local con historial rotativo (diario/semanal) y avisos si hace
  mucho que no se respalda.
- Restauración desde archivo o desde el historial de backups automáticos.

### Personalización y apariencia

- Temas oscuro, claro y personalizado con colores base (primario, secundario, terciario)
  que generan toda la paleta.
- Colores por estado de caso personalizables.
- Tamaño de fuente (pequeño, mediano, grande), animaciones y microinteracciones configurables.
- Configuración completa de la app (perfil de operador, formato de fecha y teléfono,
  casos por página, columnas visibles, búsqueda, importación).

### Notificaciones

- Centro de notificaciones persistente con historial y filtros.
- Canales in-app, sonido y escritorio con reglas de prioridad y modo no molestar.
- Agrupación de eventos para evitar spam y campana con contador de no leídas.

### Ayuda y onboarding

- Tour de bienvenida y guías interactivas de uso.
- Panel de ayuda con documentación integrada (guía, atajos de teclado, ejemplos, feedback).
- Formulario de feedback con datos de versión.

### Atajos de teclado

- Nuevo caso, cargar reporte, buscar, duplicar, exportar, cambiar de vista, búsqueda global (Ctrl+K) y más.

### Plataforma

- PWA: instalable en PC y celular, funciona sin conexión y se actualiza sola
  con aviso de nueva versión.
- Shortcuts de acción rápida (Panel principal, Nuevo caso).
- Almacenamiento 100 % local (IndexedDB + localStorage), sin servicios externos.
- Sistema de monitoreo de salud del almacenamiento con avisos de cuota y estado en línea/offline.
`;

export const DOC_LICENSE = `MIT License

Copyright (c) 2026 Yoel Callcenter

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`;
