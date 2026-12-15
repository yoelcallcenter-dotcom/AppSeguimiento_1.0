# AppSeguimiento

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
- **Navegación del diagrama**: barra con zoom visible (`−` / `%` / `+`), botón **Ajustar** para encuadrar todo, **centrar el nodo** desde su panel de propiedades y rueda con zoom al puntero; el piso de zoom baja a 12%.
- **Nodos con información resumida**: tooltip con tipo, nombre, resumen, conexiones y validación, y tinte propio en las etapas para leer la jerarquía. Se mantienen crear, seleccionar, editar, conectar, desconectar, duplicar, eliminar y propiedades.
- **Respuestas sugeridas dentro de Opciones**: badge y aviso cuando el guion repite el mismo texto, objeciones insertables como llaves y **"Copiar respuesta de otra opción"** para reutilizar lo ya escrito. Sin IA: comparación literal de texto.
- **Persistencia sin rupturas**: la estructura del guion no cambia (no hay migración), las posiciones guardadas se conservan, los speeches previos abren igual y **no se modifican registros históricos**.
- **Icono nuevo en toda la app**: `favicon.ico` con el ícono de personas + check, `favicon.svg` regenerado desde él (PNG embebido) y todo el set PWA (`icon-192/512`, *maskable*, *apple-touch* y *splash*) regenerado con `scripts/generate-icons.js` sobre el fondo `#0F1520`.
- **Fix del `RUNTIME_ERROR` en `saveVersion`** (`note_versions.where(...).equals(...).orderBy is not a function`): el podado del historial de notas usaba `orderBy` sobre una Collection de Dexie (API sólo válida en Table), así que cada guardado reportaba el error y **el historial nunca se recortaba** (crecimiento indefinido más allá del tope de 50 versiones por nota).
- **Solución**: podado con `sortBy('createdAt')` (orden ASC) borrando sólo el excedente y conservando las 50 versiones más recientes. Sin pérdida de datos: el guardado de la versión ocurría antes del fallo.
- **Tests de regresión**: podado real a 50 por fecha, límite exacto, escritura incremental y aislamiento por nota (`notesStore.versions.test.js`), más los tests del rediseño (layout horizontal, geometría de flechas, pestañas, vista previa y respuestas sugeridas).

### 1.11.5 — El Asistente de llamadas crea el caso y su evento de calendario

- **Pestaña Asistente**: la biblioteca de speechs interactivos y el Modo llamada pasan a una pestaña principal propia y dejan de estar duplicados en Útiles → Speechs, que sigue sólo con los speechs clásicos.
- **Ficha del caso desde la llamada**: nombre en mayúsculas, teléfono sólo dígitos, localidad `CIUDAD, PROVINCIA`, ART opcional sin número de lista, ocupación obligatoria sólo si es Enfermedad Profesional, ingreso `DD/MM/AA - descripción` con fecha y descripción editables por separado, lesión `lesión, zona, tratamiento;` por partes y HORA `DD/MM (HH:MM a HH:MM) - OPERADOR` con duración de 15/30 o personalizada. Observaciones, tags (minúsculas) y comentarios opcionales; se incluye el estado final del speech.
- **Estudios sugeridos sin autoasignar**: al completar la localidad se muestran todas las coincidencias del directorio con sus datos; sin coincidencia aparece el aviso exacto de posible falta de cobertura. Si la localidad cambia, el estudio incompatible se conserva visible y exige confirmación para mantenerlo.
- **Vista previa editable y confirmación explícita**: todos los campos se pueden corregir, se marcan completos/pendientes/inválidos/revisión, no se crea nada si faltan obligatorios y los opcionales no se exigen.
- **Caso + evento vinculado**: la creación revalida la ficha, usa el módulo de casos y el motor de citas existentes, y es idempotente ante doble clic o reintento (token + clave natural). Si falla el guardado la ficha se conserva; si falla el evento se puede reintentar sin duplicar el caso.
- **Ficha del gestor e historial**: ficha copiable con `ART (nro)` cuando existe en el directorio (el caso guarda sólo el nombre) y creación distinguida como `asistente-llamadas`. Sin confirmación no se registra nada. No se alteran casos existentes, creación manual, historial, calendario, backups ni import/export.

### 1.11.4 — Correcciones generales de calendario, notas y navegación

- **Calendario**: los eventos vinculados muestran un outline con el color del estado **real** del caso (se actualiza al cambiar el estado) y suman una acción para abrir el modal del caso vinculado sin perder la edición del evento. Los eventos sin caso no cambian.
- **Notas**: vista reorganizada en paneles con mejor jerarquía y responsive, manteniendo todas las funciones y el espacio de escritura. Se conservan los saltos de línea en notas históricas, plantillas, texto pegado, guardado y recuperación (texto plano → párrafos/`<br>`, HTML existente intacto).
- **Modal del caso**: pestañas en orden Reportes → Comentarios → Herramientas → Historial, con contenidos y acciones intactos.
- **Útiles / Directorios**: orden Estudios Jurídicos → Lesiones → Aseguradoras → Tránsito → ProLegal, solo a nivel de presentación.
- **Alcance acotado**: no se modifican el asistente interactivo, su constructor visual, la estructura de los casos ni los datos históricos.

### 1.11.3b — Hotfix de búsqueda en ProLegal

- **URL vigente**: el click en el nombre del caso abre `https://prolegal.com.ar/buscar?q=<nombre>` (antes `/search`), con `encodeURIComponent` para tildes, Ñ, espacios múltiples y caracteres especiales.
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
- **Pan, zoom, arrastre y auto-organizar** con posiciones guardadas en un `layout` opcional (el formato de archivo sigue siendo v2), más **deshacer/rehacer** local a la sesión del constructor.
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

- **La reparación ahora borra las TRES bases locales**: `AppData`, `CasesDB` y también `AppDiagnostics` (el log de errores) — antes, un archivo de log dañado volvía a apretar la alarma de pérdida con cada error, sin forma de curarlo desde la app.
- **Diagnóstico cuando la reparación no basta**: si el drop se completa y las lecturas siguen fallando (borrado bloqueado por otra pestaña o la PWA, u otro origen), el banner lo dice explícitamente con los pasos a seguir (cerrar todas las ventanas del sitio, "Clear site data" en el origen correcto desde F12 → Application → Storage) en vez de repetir el mismo error sin contexto.
- **Reparar junto al "Historial ilegible"**: el botón "Reparar base de datos" (doble confirmación) aparece en Configuración → Datos, debajo del propio mensaje de historial ilegible — no hay que buscarlo en el banner o en Diagnóstico.
- **La config de Liquidaciones se muda a la tab Productividad**: "Configuración → Productividad → Liquidaciones" (antes en la tab General), junto a las funciones personales con las que se usa; el texto de ayuda en línea del módulo apunta a la nueva ruta.

### 1.10.8 — Export resistente, reparación profunda y snapshot local ante bases dañadas

- **Backups que resisten la pérdida de datos**: con una tabla o registro dañado por Chromium, el export ya no falla entero — lee lo legible (por índice de claves, con bisección numérica como último recurso), marca lo perdido en `backup.salvage` y la descarga "lo disponible" funciona; al restaurar, las tablas marcadas conservan los datos locales y se avisa qué faltó.
- **Reparación de la base dañada desde la app**: "Reparar base de datos" (banner de pérdida y Configuración → Sistema → Diagnóstico, con doble confirmación) borra y recrea AppData y CasesDB con `indexedDB.deleteDatabase()` — la única vía de curar "Data lost due to missing file" desde dentro de la aplicación — y la huella de conteos intacta dispara después la alarma "notas: X → 0" con restauración a un clic.
- **Snapshot de emergencia en `localStorage`**: cada backup automático deja copia JSON en un origen independiente de IndexedDB (hasta ~4,5 MB), se puede restaurar desde el banner o Configuración → Datos aunque la base esté muerta, y "Borrar todos los datos" lo elimina junto con el resto.
- **"Borrar todos los datos" sin abortos**: los clears se ejecutan tabla por tabla (una tabla dañada ya no deja el resto sin vaciar, con aviso "parcial" cuando corresponde) y se agregan las tablas de liquidaciones que faltaban.
- **Corrección**: el "Restaurar desde archivo" del banner de pérdida fallaba siempre en producción (se validaba el wrapper de parse en vez del backup); ahora importa el backup real, con `omitirChecksum` cuando el archivo marcó mismatch.

### 1.10.7 — Diagnóstico honesto de backups ante pérdida de almacenamiento

- **El Diagnóstico deja de mentir sobre los backups**: con la base dañada, el historial ilegible se informa como "Historial de backups ilegible" (con la salida: recargar o restaurar desde archivo) en vez de "Todavía no existe ningún backup en el historial"; el error de la verificación completa explica la consecuencia y los pasos a seguir.
- **Historial que no queda vacío tras una recreación de la DB**: el backup automático se ejecuta de inmediato cuando el historial está vacío, aunque `backup-last-run` (que vive en `localStorage` y sobrevive al desastre) diga que "acaba de correr" — antes podía pasar un día entero sin respaldo.
- **Aviso honesto sin huella previa**: si la pérdida se detecta en una sesión sin huella de conteos con qué comparar (p. ej. primer arranque ya con la base rota), la app informa que los datos no se pueden verificar en lugar de celebrar una recuperación incierta.

### 1.10.6 — Detección y recuperación de pérdida del almacenamiento local

- **Banner de emergencia de pérdida de datos**: si el navegador pierde los archivos de IndexedDB ("Data lost due to missing file"), la app ahora lo detecta en un único punto (el servicio de errores), avisa con un banner fijo en todas las vistas —antes mostraba listas vacías sin ningún aviso— y ofrece recargar, restaurar desde un archivo de backup o descargar lo disponible.
- **Detección de recreación vacía**: una huella de conteos en `localStorage` compara cada arranque con la última sesión; si la base volvió con menos datos ("notas: 42 → 0"), sale la alarma de pérdida silenciosa con restauración a un clic. Sin falsos positivos: borrados legítimos, restores y el vaciado deliberado re-sincronizan la huella.
- **Diagnóstico con causa raíz**: los reportes heredados `reportError({type, message, context})` ahora guardan la causa real (`metadata.cause` + stack de respaldo), por lo que los logs de producción dejan de llegar vacíos.

### 1.10.5 — Configuración centralizada de Liquidaciones

- **Configuración → Productividad → Liquidaciones** (sub-sección con tabs General, Tarifas, Reglas de liquidación, Premios e Historial): mínimo de firmas editable, tarifas por categoría con alta/edición/desactivación (nunca eliminación), interruptor del segundo concepto, premios por top (fondo, puestos y distribución fija o porcentual con validación estricta del fondo) e historial de auditoría con restauración confirmada. *La ubicación cambió en 1.10.9: antes estaba en la tab General.*
- **Mi Espacio consume la misma fuente de verdad**: las liquidaciones en preparación se recalculan con la configuración vigente (las cerradas conservan su instantánea histórica); los puestos del top se asignan a mano con anti-duplicado y los importes de premio se calculan con la distribución vigente, con el saldo sin asignar a la vista.
- **Persistencia AppData v12 (aditiva)**: tabla de auditoría de la configuración, incluida en backup/export/import; compatibilidad total con configs y backups anteriores (defaults mergeados, sin migración destructiva).

### 1.10.4 — Módulo de Liquidaciones en Mi Espacio

- **Liquidación por firmas en Mi Espacio**: nueva sub-sección con período y fecha de cierre, resumen económico, tabla por estudio y detalle por concepto. El mínimo de 14 firmas netas es un requisito de habilitación (si se alcanza, pagan todas las netas); tarifas iniciales centralizadas y provisionales, bajas automáticas/manuales con validación anti-duplicado, y cierre con instantánea histórica que no se recalcula.
- **Premios por top manuales**: toggle "Está en el top" por período —declaración manual, sin ranking automático— con fondo y puestos como valores provisionales.
- **Persistencia nueva (AppData v11, aditiva)**: `liquidaciones` y `liquidacion_top`, ambas incluidas en backup/export/import sin romper backups anteriores.

### 1.10.3 — Modales de evento rediseñados y cita con horario real
- **La cita de un caso nuevo nace con su horario real** (no a las 09:00): el parser de CITA ahora entiende el formato del paste del sistema cliente ("19/10 (12:30 a 13:00) - Yoel Libay") y la regla automática usa la fecha y el rango de la cita; además no duplica el evento cuando `syncCitaEvent` ya lo creó.
- **Modales de evento rediseñados**: el form del calendario queda en secciones (Cuándo / Detalles / Clasificación / Vinculaciones) con preview en vivo del evento en el header, estado en chips de color y hora fin auto-calculada al mover el inicio.
- **"Vincular casos" sin repetición**: el nombre del caso aparece una sola vez; los chips del buscador ganaron "abrir caso" y "quitar", y el dropdown abre vacío y se navega con ↑/↓.
- El form de evento desde el caso (`InlineEventForm`) y la tarjeta de reprogramación del Reporte Rápido comparten el mismo lenguaje visual.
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
- Marcador del día de hoy en el filtro de Día y auditoría de color que reparó el patrón `var(--token)NN` en toda la app.

### 1.9.x — Speechs Interactivos y refinamiento
- **Speechs Interactivos**: recorridos por pasos con editor de árbol, duplicación, ejecución paso a paso y exportación/importación en JSON versionado.
- Sistema global de pills/tabs con alineación configurable y filtro rápido de casos en el header.
- Categorías y variables configurables en Conversación Sugerida, objeciones vía llaves en Speechs, fechas en hora local y backups sin anidamiento.

### 1.8.4 — Configuración y Personalización
- **Configuración rediseñada**: 17 secciones con navegación unificada por pills, encabezados con ícono y descripción, sugerencias homogéneas y tarjetas consistentes.
- **Vistas y Mi Espacio**: reordenables con íconos por bloque desde Apariencia → Vistas; el Dashboard usa un registro único compartido y el editor normaliza órdenes antiguas automáticamente ("Próxima actividad" y "Próximos eventos" ahora son bloques separados).
- **Español / English**: se eliminó la opción "Português"; una configuración previa en `pt` se migra automáticamente a Español al abrir Configuración.

### 1.8.3 — Estadísticas y Cálculos
- **Días hábiles efectivos (FH = TM − FS − In − Fe − Va)**: todos los promedios, ritmos, tendencias, comparativas y metas descuentan de forma consistente fines de semana (según `workingDays` del perfil), inasistencias, feriados y vacaciones; los solapes se cuentan una sola vez.
- **Disponibilidad corregida**: `getAvailabilitySummary` solo cuenta días laborables efectivos; metas semanales respetan el último día hábil real y el ritmo del día promedia sobre 30 días hábiles efectivos.
- **Analítica efectiva**: promedios diarios, tendencias por día/semana, proyecciones y series del dashboard/exporte omiten días no laborables por disponibilidad.

### 1.8.2 — Exportaciones y Documentación
- **CSV analítico**: toggle "Detalle por caso / Analítico (resumen)" en el exportador, con KPIs, productividad, conversión, estados, estudios, aseguradoras, localidades, tendencias, comparativas y períodos en un solo archivo para el rango seleccionado.
- **PDF de Mi Espacio completo**: ahora exporta disponibilidad, progreso de metas, ritmo del día, estadísticas de efectividad por día efectivo y próximos eventos además de perfil, jornada, métricas y resumen del período.
- **Ejemplos de casos reales**: 4 casos de ejemplo con ART + horario de cita, operador asignado y cita dinámica con fecha de hoy.
- **Pegado de ficha con HORARIO**: el pegado completo adiciona el campo `HORARIO:` a las observaciones (mantiene el resto de campos).

### 1.8.1 — Consistencia Visual y Experiencia de Uso
- Filtros unificados con primitivas reutilizables (`FilterBar`, `FilterGroup`, `FilterLabel`, `FilterChip`, `FilterCounter`).
- `PipelineBar` con multi-selección de estados (quickFilter con arrays, botón Limpiar y contadores).
- Cuadros de búsqueda estandarizados (`SearchInput` con botón X) en toda la app y búsqueda global (Ctrl+K) agrandada con contador de resultados.
- Reportes con orden fijo (MonthDayFilter → PipelineBar → Reportes Guardados → Lista → Paginación).
- Modal de caso: footer en una fila y reportes editables inline con plantillas; Editar/Reporte se apilan sobre VerCaso (`useModalStack`, `inert`, `z-submodal`).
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
- **Búsqueda global** (`GlobalSearch`): búsqueda en tiempo real por nombre, teléfono, localidad, `#etiquetas`, `@comentarios`, reportes e historial de casos, con navegación contextual (Ctrl+K).
- **Pegado inteligente**: al pegar una ficha completa se detecta automáticamente el tipo de ingreso con palabras clave configurables (Configuración → Tipos de Ingreso).

### Estadísticas y Analítica
- Dashboard multi-pestaña (Analítica, Resumen, Rendimiento, Geografía, Estudios, Estados).
- KPIs, insights automáticos, distribución por estado/categoría, tendencia 30 días, barras apiladas, tipos de ingreso y evolución.
- Logro de objetivos, funnel de conversión, mapa por localidad, próximos eventos.
- Pestañas, widgets y métricas configurables.

### Útiles
- **Speechs**: guiones predefinidos con copia al portapapeles y edición directa, más el **Asistente (Interactivo) de Llamadas** — recorridos por etapas, preguntas y opciones ramificadas con respuestas sugeridas, plantillas de registro con condiciones y mapeo al caso, editor con árbol de flujo, duplicación, ejecución paso a paso, **Modo llamada** con llamadas pendientes retomables y exportación/importación en JSON versionado (Copia, Reemplazar u Omitir).
- **Objeciones**, **Conversaciones Sugeridas** (con variables `{OPERADOR}`), **Aseguradoras** (ART y Tránsito), **Lesiones**, **Pasos a Seguir**, **Tips**, **Links útiles**.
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

```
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
```

### Flujo de Datos

1. **Evento de app** → `eventBus.emit(AppEvents.XXX, data)`
2. **NotificationManager** recibe el evento, lo normaliza y evalúa con RuleEngine.
3. **RuleEngine** decide: ¿es duplicado? ¿se agrupa? ¿modo no molestar?
4. **NotificationStore** guarda la notificación (estado + localStorage).
5. **SoundSystem** reproduce sonido si está habilitado.
6. **ToastContainer** renderiza toast si notificaciones in-app están activas.
7. **NotificationBell** actualiza el badge de no leídas.
8. **NotificationCenter** muestra el historial persistente.

Prioridades: **BAJA** (Centro, sin toast, sin sonido) · **MEDIA** (Centro + toast, sin sonido) · **ALTA/GRAVE** (Centro + toast + sonido). Deduplicación por `eventKey`.

### Uso desde componentes

```jsx
import { useNotify } from '../../hooks/useNotify';

function MiComponente() {
  const { notify, success, error, warning, info } = useNotify();

  const handleClick = () => {
    success('Operación exitosa', 'Los datos se guardaron correctamente');
  };
}
```

### Uso desde cualquier lugar (sin hook)

```js
import { notificationManager } from '../../core/notifications/notificationManager';

notificationManager.notify({
  type: 'error',
  title: 'Error de sincronización',
  message: 'No se pudieron guardar los datos',
  priority: 'high',
});
```

### Configuración y persistencia

- Se gestiona en **Configuración → Notificaciones**: canales (In-App, Sonido), tipos, frecuencia de agrupación y modo No molestar.
- Las notificaciones se almacenan en localStorage bajo `app_notification_center` (límite 200) y sobreviven a recargas.

## Sistema de Temas

Centralizado en `src/core/theme/` con arquitectura de tokens:

```
src/core/theme/
├── themeTokens.js       # Tokens de color (dark/light) + mapeo a CSS vars
├── themeManager.js      # Singleton que aplica temas y persiste en localStorage
└── colorUtils.js        # Utilidades de color (mezcla, generación de paletas)
```

`themeManager.init()` carga el tema guardado y aplica cada valor como CSS variable en `<html>`. Para tema personalizado, los colores base pasan por `generatePalette()` para generar la paleta completa.

**Variables clave**: `--color-bg`, `--color-surface`, `--color-surface2`, `--color-text`, `--color-text-muted`, `--color-accent`, `--color-border`, `--color-primary`, `--color-secondary`, `--color-success`, `--color-warning`, `--color-danger`, `--color-estado-*` (por estado de caso).

**Sistema de botones** (`src/components/common/Btn.jsx`): `Btn` con variantes `solid`, `outline`, `ghost`, y atajos `PrimaryButton`, `SecondaryButton`, `OutlineButton`. Tamaños `sm`/`md`/`lg`; estados hover (lift + opacity), active (press), disabled y focus-visible (ring).

## Estructura de la UI

```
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
```

## Comandos

| Comando | Qué hace |
|---|---|
| `npm install` | Instala dependencias |
| `npm start` | Dev server (regenera docs) |
| `npm run build` | Build de producción a `build/` |
| `npm run test:run` | Suite completa con Vitest (una pasada) |
| `npm run test` | Vitest en modo watch |
| `npx vitest run <archivo>` | Un solo archivo de test |

## Atajos de Teclado

| Atajo | Acción |
|-------|--------|
| `Ctrl + N` | Nuevo caso |
| `Ctrl + R` | Cargar reporte |
| `Ctrl + F` | Buscar casos |
| `Ctrl + S` | Guardar datos |
| `Ctrl + D` | Duplicar caso |
| `Ctrl + E` | Exportar seleccionados |
| `Ctrl + H` | Abrir ayuda |
| `Ctrl + K` | Búsqueda global |
| `Ctrl + 1-7` | Cambiar vista |
| `Escape` | Cerrar modal |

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

```bash
npm run build
# Build command: npm run build
# Output directory: build
# Framework preset: Create React App
```

### Netlify

```bash
npm run build
# Public directory: build
# Build command: npm run build
# SPA fallback: /*  →  /index.html
```

### Servidor propio (Nginx / Caddy / host estático)

```bash
npm run build
# Subí el contenido de /build
```

**Importante para la PWA:**
- Servir por **HTTPS** (o localhost) — obligatorio para service workers.
- Configurar el servidor para que `asset-manifest.json` y `sw.js` no se cacheaden de forma agresiva (`Cache-Control: no-cache`).
- Para Vercel/Netlify no hace falta nada extra.

### Probar localmente

```bash
npm run build
npx serve -s build      # o: npm run preview
# Abrir http://localhost:5000
```

El service worker solo se activa en el build de producción (`npm run build`).

---

## Documentación

- **Changelog**: todas las novedades desde 1.6.0 en adelante en `src/docs/CHANGELOG.md` (y su copia `public/docs/CHANGELOG.md`).
- **Contexto técnico del proyecto**: `PROJECT_CONTEXT.md` (arquitectura, comandos, gestión de datos y versiones).
