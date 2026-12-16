# Persistencia: local primero
Decisión inicial: no crear Firebase ni requerir cuenta. IndexedDB para múltiples partidas, instantáneas versionadas y transacciones atómicas; guardar mundo, semilla/estado RNG, reloj, habitantes, IDs/parentesco, relaciones, necesidades, órdenes, colas, reservas, inventarios, recursos, edificios, construcción parcial, tecnologías y eventos. Autoguardado periódico y en hitos; no depender exclusivamente del evento de cierre. Pausa al cerrar por defecto; avance offline opcional futuro y limitado.
Interfaz de SaveRepository independiente del motor y renderer: list, load, save, delete, export/import. Implementación en memoria para pruebas e IndexedDB para uso. Validar esquema, migraciones, integridad de referencias y límites antes de importar; no ejecutar código de archivos. Exportación JSON y aviso de que borrar datos del navegador puede perder partidas. Probar recuperación ante escritura fallida, recarga a mitad de tarea y versiones antiguas.
Firebase opcional cuando se necesite sincronización/cuentas o publicación en Firebase Hosting (hosting no exige almacenar partidas en nube). Avisar a Gian antes de crear/configurar el proyecto. Si se añade nube: Auth, datos bajo UID, reglas denegación por defecto, pruebas de aislamiento, conflictos de versión y escrituras agrupadas; no escribir cada tick ni subir secretos. Multijugador necesita servidor autoritativo separado. No afirmar que guardado local equivale a copia de seguridad.

## Territorio y ofrendas
Incluir sectores reclamados (IDs deterministas), historial de ofrendas/expansiones, estado de solicitudes y recursos reservados cuando se implemente el ritual físico. Validar que el territorio fundador y sectores reclamados existan y sean contiguos; la compra debe ser atómica con el inventario y no repetirse al recargar. Guardar en la misma instantánea/transacción del mundo, sin dinero real ni dependencia de Firebase.

## Crianza animal
Persistir identidad de todos los animales, estado doméstico, sexo, edad, nutrición, descanso reproductivo, IDs de padres y contador Husbandry.nextBirth junto a plazas y tareas. Reconstruir modelos gráficos por ID tras cargar; no generar una nueva cría por reconstrucción de escena. Validar capacidad y unicidad de IDs. Los modelos y escalas visuales se derivan del estado, no son datos de guardado.

## Liderazgo
Persistir ChiefState.id e historial de mandatos con ID del habitante, nombre, inicio/fin y motivo de elección. Validar el líder adulto existente y reconciliar vacancias al cargar; no duplicar el mandato vigente. El distintivo 3D se deriva del ID del líder.

El altar inicial se guarda como coordenada determinista de Territory.altar, validada dentro de tierra propia y protegida de construcciones. Al restaurar, las fronteras se derivan de los sectores reclamados; no guardar geometrías ni recrear pagos. En esta versión las ofrendas son instantáneas, aún sin tareas de transporte o ceremonia.
