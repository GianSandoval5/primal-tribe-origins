# Roadmap y registro de entregas
Hitos lógicos, no números obligatorios de PR. Actualizar estados y evidencia después de cada integración.
| Hito | Entrega | Estado |
|---|---|---|
| 01 | Vite/TS/Three, escena procedural, ocho fundadores, selector, hambre/sueño básicos | PR #1 integrado; CI verde; prototipo |
| 02 | GDD, roadmap, persistencia y política de PR/CI | PR #2 integrado; revisión estática |
| 03 | Lockfile, revisión de deuda inicial, motor modular y pruebas | Parcial: PR #3, núcleo validado; lockfile y build web pendientes |
| 04 | Terreno/biomas, cámara, selección, HUD y controles táctiles | Parcial: PR #4 y #5 integrados; validación gráfica y selección pendientes |
| 05 | Modelos humanos, animación, navegación, obstáculos y destinos | Parcial: PR #6 integrado; PR #7 integrado por el propietario; PR #8 núcleo A* y #9 simulación espacial integrados; PR #10 integrado; conexión gráfica pendiente de validación visual |
| 06 | IA de necesidades, órdenes, colas, reservas y reanudación | Parcial: PR #9 efectos condicionados a llegada; colas y reservas pendientes |
| 07 | Recolección, inventario, transporte y almacén | Parcial: PR #11 inventarios, #12 nodos y #13 transporte integrados; PR #14 economía conectada a simulación espacial; almacén gráfico y HUD pendientes |
| 08 | Planos, recursos y construcción visible por etapas | Parcial: PR #15 planos y seis etapas integrados; PR #16 integrado por el propietario; PR #17 colisiones lógicas de cabañas; validación visual pendiente |
| 09 | Interiores, techos, puertas, cupos y uso animado | Parcial: PR #17 acceso por puerta y reserva de cama; PR #19 integrado por el propietario; PR #20 asientos reservables para comedor |
| 10 | Mejoras físicas, mantenimiento, cocina y descanso | Parcial: PR #18 niveles 1–5 y descanso integrados; PR #19 integrado por el propietario; PR #20 cocina y comedor en motor; PR #21 integrado por el propietario; validación visual pendiente; capacidad ampliada y mantenimiento pendientes |
| 11 | Fauna, caza, pesca, herramientas y artesanía | Parcial: PR #22 taller lógico integrado; PR #23 integrado por el propietario; PR #28 fauna finita y caza lógica en borrador; validación gráfica, desgaste y pesca pendientes |
| 12 | Arquería, mazo, lanzas, guardias y defensa | Parcial: PR #24 entrenamiento de arquería integrado; PR #25 integrado por el propietario; PR #26 entrenamiento de mazo integrado; PR #27 integrado por el propietario; validación gráfica pendiente |
| 13 | Agricultura, corrales y domesticación | Pendiente |
| 14 | Relaciones, parejas, hogares, embarazo y nacimientos | Pendiente |
| 15 | Crianza, aprendizaje, envejecimiento, muerte y genealogía | Pendiente |
| 16 | Jefe, consejo, delegación, sucesión e historia | Pendiente |
| 17 | Guardado IndexedDB, slots, migraciones, autoguardado, export/import | Pendiente; adelantar mínimo funcional cuando el esquema se estabilice |
| 18 | Clima, estaciones, eventos, sonidos y sociedad | Pendiente |
| 19 | Tecnologías, eras, comercio, tribus rivales y expansión | Pendiente |
| 20 | Misiones, modos, logros, estadísticas y personalización | Pendiente |
| 21 | Rendimiento móvil, accesibilidad, PWA, pruebas integrales y publicación | Pendiente |
| 22 | Firebase Auth/sincronización opcional y servidor multijugador futuro | Diferido; decisión del propietario |

## Evidencia PR #3
- Node 22.16.0: `node --experimental-strip-types --test --experimental-test-coverage tests/*.test.ts`: 12/12 pruebas; 100% líneas, ramas y funciones en world.ts.
- TypeScript 5.8.3: `tsc --noEmit --strict --target ES2022 --module ESNext --moduleResolution Bundler src/simulation/world.ts`: correcto.
- Blobs verificados contra los archivos probados: world.ts faf3d9a6e90fdc6bbd633d7c02c2a2118968ffa2; world.test.ts a9961e765e918d99be62cc2063d715b07c1f9d6d.
- Sin Actions. npm registry inaccesible (EAI_AGAIN); cache offline insuficiente. No se generó lockfile ni se verificó build web completo. UI existente intacta; la nueva actividad de espera se muestra como texto, sin navegación física todavía.

## Evidencia PR #4
- Terreno determinista 96×96, río sinuoso, montaña, pradera, bosque y orilla; semilla inicial 42; 194 árboles y 179 rocas sin solapamiento de centros menores a 2.2 unidades.
- 18/18 pruebas Node locales; 100% líneas/ramas/funciones en terrain.ts y world.ts; TypeScript estricto de ambos módulos sin errores.
- Render Three.js todavía no conectado a este módulo; build completo pendiente por falta de dependencias npm. Sin Actions.

## Evidencia PR #6
- PR #5 confirmado integrado en main; no se ha verificado su render en navegador en esta sesión.
- 26/26 pruebas locales en Node 22.16.0; cobertura 100% líneas, ramas y funciones de identity.ts, orders.ts, world.ts y terrain.ts. TypeScript 5.8.3 estricto de módulos puros aprobado.
- Ocho fundadores con sexo, edad, apariencia, IDs de parentesco y pareja inicialmente vacíos. Órdenes por IDs individuales y grupales atómicas, rechazo de menores para trabajo adulto y preservación de actividad temporal. No implementa todavía envejecimiento, familias ni selección gráfica; UI aún utiliza asignación directa.
- Blobs contrastados con archivos locales probados. Sin Actions; npm sigue inaccesible (EAI_AGAIN), lockfile, build web y validación gráfica pendientes.

## Evidencia PR #7
- 31/31 pruebas locales (Node 22.16.0), 100% líneas, ramas y funciones de los módulos puros evaluados: pose, identity, orders, world y terrain. TypeScript 5.8.3 estricto de estos módulos aprobado con allowImportingTsExtensions.
- Blobs probados y contrastados: pose.ts 3e564c5e707099eed62adda36e8eb790fe517652; pose.test.ts 6f3983266aa85a9115e760db869466d83a1df4f1.
- Modelos humanos procedurales articulados, selección por raycast/lista, ficha, cámara de seguimiento y animaciones iniciales. Los destinos son puntos ilustrativos; todavía no hay navegación, consumo condicionado a llegada ni edificios funcionales.
- PR en borrador: revisión estática de integración; TypeScript completo, Vite y prueba visual pendientes (npm registry EAI_AGAIN). Sin Actions; no marcar hito completo ni integrar antes de validación.

## Evidencia PR #8
- PR #7 confirmado integrado por el propietario; no equivale a validación visual.
- A* determinista de cuatro vecinos, cuadrícula transitable, obstáculos naturales, margen del río y límites; seguimiento de puntos con presupuesto de distancia, sin sobrepasar el destino. No hay puentes ni obstáculos dinámicos todavía.
- Node 22.16.0: 38/38 pruebas locales, navegación 100% líneas/funciones y 97.87% ramas; TypeScript 5.8.3 estricto de módulos puros aprobado. Blobs probados: navigation.ts 2943521c4e196c1df8cec9fb6624ad526be14718 y navigation.test.ts 4f9e52582100b9b11d66e0d10b3328cda74d72a1.
- Sin Actions; registro npm aún inaccesible (EAI_AGAIN). Núcleo independiente del renderer; conexión a habitantes y ejecución de tareas al llegar son siguientes pasos.

## Evidencia PR #9
- Simulación espacial separada del renderer: posiciones por ID, destinos provisionales individuales, A* y avance de una celda por tick. Bloqueo de fogata central. No consumir ni trabajar durante desplazamiento; conservar profesión y recalcular al cambiar de objetivo. Interpolación visual disponible; renderer todavía no conectado.
- 45/45 pruebas locales en Node 22.16.0 con cobertura: spatial.ts 100% líneas/funciones y 96.15% ramas. TypeScript 5.8.3 estricto de módulos puros aprobado. Blobs contrastados con archivos probados: world.ts 048cb2b42a1f09d746cb917293f1e939e71d92c0, spatial.ts 47b9f8c767938759d9985a0597b4f90efecbe74e, spatial.test.ts 1835b582326c79b6d8b7c50fe7a5f5fe7b6940bd.
- Sin Actions. Todavía no hay edificios funcionales, reservas, colisiones entre habitantes ni persistencia espacial. Destinos fijos de prototipo para los ocho fundadores.

## Evidencia PR #10
- Conexión del renderer a posiciones por ID y tick espacial; interpolación entre celdas consecutivas, orientación y animación de marcha; HUD distingue desplazamiento, ejecución y ruta bloqueada. Se elimina movimiento circular ilustrativo.
- Revisión estática del cambio; las 45 pruebas del núcleo corresponden al PR #9, no validan el renderer. npm install --offline devuelve ENOTCACHED y npm view three@0.173.0 devuelve EAI_AGAIN en esta sesión. Build y prueba visual pendientes; no ejecutar Actions ni marcar como validado.

## Evidencia PR #11
- Cada fundador recibe inventario independiente y serializable, 12 unidades de capacidad provisional compartida entre 12 tipos de recurso; entradas, salidas y transferencias completas sin duplicación ni pérdida. El alimento global anterior permanece separado hasta integrar el ciclo económico. No hay interfaz de inventario ni recolección física todavía.
- Node 22.16.0: `node --experimental-strip-types --test --experimental-test-coverage tests/inventory.test.ts` 8/8; inventory.ts 100% líneas/ramas/funciones. TypeScript 5.8.3 estricto de world, identity e inventory aprobado. Blobs verificados contra archivos probados: inventory.ts 188347c204b69ed18d5603d359425bfd526319f4, inventory.test.ts 8b18ba570c91d7bdf7744bed727d14dc771411c6, world.ts 889678388399a2951d9be50b25df89da2e989557.
- No se ejecutó la suite acumulada completa en esta sesión ni el build gráfico. Sin Actions. PR #10 confirmado integrado, sin evidencia nueva de validación visual.

## Evidencia PR #12
- Árboles y rocas con ID determinista, existencias finitas (base 24 madera/16 piedra ajustadas por escala), reserva exclusiva y búsqueda de celda de acceso mediante A*. Extracción atómica con capacidad y distancia limitadas; agotamiento libera la reserva. No se conecta aún al tick ni a la representación gráfica.
- Suite acumulada local: 61/61 pruebas; resources.ts 100% líneas/funciones y 97.50% ramas. TypeScript estricto de módulos puros aprobado. Blobs contrastados: resources.ts 359dab52f72676aa98111ed1a5cc32e89aeb6769, resources.test.ts e4cfa492ebd03fb05ff213b2b0f0bae0b0ae7b68.
- PR #11 confirmado integrado. Sin Actions. Build gráfico y lockfile no verificados en este PR. La cantidad y alcance de recolección son parámetros provisionales de balance.

## Evidencia PR #13
- Máquina de estados de recolección y transporte: ruta hacia recurso, reserva, extracción al llegar, traslado al depósito y entrega limitada por capacidad. Interrupción libera reserva y conserva carga; puede reanudar desde nueva posición. Materiales conservados aun con depósito lleno o destino inaccesible. Parámetros provisionales: 4 unidades por viaje y depósito de 240 unidades.
- Node 22.16.0: 6/6 pruebas específicas de haul.test.ts; haul.ts 100% líneas/funciones y 87.69% ramas. TypeScript 5.8.3 estricto del módulo y dependencias aprobado. Archivos de dependencia contrastados con blobs de main; nuevos blobs probados: haul.ts 356bea5ab45ecb12827254dee1d13ecad8d0324f y haul.test.ts e24c1251d60004be3ffd05a2e55c8c2a649d3cf6.
- Sin Actions. No se ejecutó la suite acumulada completa ni el build web. El ciclo es un módulo probado, todavía no conectado al tick de los habitantes ni a las animaciones. El depósito lógico no es todavía un edificio físico.

## Evidencia PR #14
- Oficios leñador y cantero seleccionables mediante la lista de profesiones existente; extracción, transporte y entrega al depósito lógico integrados al tick espacial. Hambre, sueño y cambios de oficio interrumpen el trabajo y liberan reservas sin perder carga; la marcha usa las posiciones del motor. Los oficios anteriores mantienen su comportamiento; comida todavía usa la economía provisional anterior.
- 73/73 pruebas locales (Node 22.16.0), cobertura 100% líneas/funciones y 97.81% ramas en reporte agregado (incluye tests); spatial.ts 100% líneas/funciones y 95.24% ramas. TypeScript 5.8.3 estricto de módulos puros aprobado. Blobs contrastados: world.ts 605234d2bf158aa048113b4180058640bcf1abac, spatial.ts afc1cf9d5f35e2447c4d61dccbab1448b10095b8, economy.test.ts 85f77750913fb4fdc74c90794fae3008d91ef474.
- Depósito provisional de 240 unidades en (0,8); viajes de 4 unidades. No hay edificio, HUD de materiales, representación de cargas o agotamiento visual de recursos todavía. Al cambiar a un oficio no recolector, se conserva la carga hasta volver a un oficio de materiales. Sin Actions; build web y validación visual pendientes.

## Evidencia PR #15
- Plano de cabaña 3×3, cuatro orientaciones, acceso exterior, validación de cuadrícula, desnivel, superposición y zonas protegidas. Seis etapas: marcado, base, postes, paredes, techo y acabados; coste provisional 12 madera, 6 piedra y 17 ticks de trabajo efectivo. El constructor viaja al depósito, recoge, transporta, entrega y trabaja al llegar. El progreso y la carga sobreviven a interrupciones; las entregas no exceden el requisito de la etapa. La primera obra pendiente se atiende automáticamente.
- Node 22.16.0: 78/78 pruebas de la copia local con cobertura; construction.ts 100% líneas/funciones y 96.43% ramas; spatial.ts 100% líneas/funciones y 96.55% ramas. TypeScript 5.8.3 estricto de módulos puros aprobado. Blobs nuevos verificados: construction.ts fb33934f6d17d57103cee1b5ef25a2e374dc20e1, spatial.ts da5366448cdb7c5debdf780b1bd4ca145722ccec, construction.test.ts 3446d9202445c48bfe2982b322ab6af84fcd6bf1.
- Sin Actions. API de colocación aún sin interfaz; no se crean cabañas automáticamente. Sin geometría, colisiones de edificios, plazas múltiples de trabajo ni reservas de carga en tránsito (el sobrante permanece en inventario personal). Sin obra pendiente el constructor conserva comportamiento provisional anterior. Build web no ejecutado.

## Evidencia PR #16
- UI de colocación con toque en terreno, vista previa válida/inválida, rotación de 90°, confirmación y cancelación; revalida antes de confirmar. Cabaña procedural por seis etapas, puerta orientada al acceso, acopio visible, plataforma de depósito, contadores de materiales, carga representada en personajes y progreso por trabajo efectivo.
- Copia local: Node 22.16.0, 81/81 pruebas con cobertura; reporte agregado 100% líneas/funciones y 97.86% ramas (incluye tests); TypeScript 5.8.3 estricto de módulos puros aprobado. Blobs probados y contrastados: construction-view.ts a4d08b3acd4bca1de30a5e452ceb73dd85a3cc8f; construction-view.test.ts 9805935c15de60a88e31226ba234b964acafca7a.
- Revisión estática de main.ts y building.ts; build y prueba visual pendientes por EAI_AGAIN al consultar npm. PR en borrador, sin Actions. Depósito abierto provisional, no edificio cerrado; cargas y acopio son representaciones simbólicas. No se implementan aún colisiones dinámicas de edificios, interiores utilizables ni eliminación gráfica de recursos agotados.

## Evidencia PR #17
- PR #16 confirmado integrado por el propietario. Huella de obra bloqueada; cabaña terminada abre la celda de puerta y una celda central de descanso. A* evita paredes y recalcula al invalidar un siguiente paso; la colocación rechaza accesos desconectados del depósito y protege posiciones actuales/previas.
- Reserva exclusiva de una cama por cabaña terminada; elección por longitud de ruta, rechazo de cama ocupada, descanso al llegar y liberación al cambiar de actividad. Si no hay cama accesible, conserva descanso exterior provisional. No hay asignación familiar permanente ni colisiones entre personas.
- Copia local Node 22.16.0: 87/87 pruebas; interiors.ts 100% líneas/ramas/funciones; spatial.ts 100% líneas/funciones, 95.89% ramas. TypeScript 5.8.3 estricto de módulos puros aprobado. Blobs contrastados: interiors.ts 4e6225adf5af773fa95e46afe9ec23bd67e3fac3; spatial.ts 720f5854e67e4583d500cbcb11408abfb86ddedc; interiors.test.ts 7cf985f6319f0868f9dfa68e380b27f4b3f54592.
- Sin Actions. No se ha ejecutado build web ni validación visual. Cama lógica central aún no coincide con el mueble 3D anterior; pendiente ocultación del techo, alineación de pose y visualización de ocupación. Las colisiones son discretas, no físicas continuas.

## Evidencia PR #18
- Cabañas de nivel 1 a 5; orden de mejora solo sobre cabaña terminada, un nivel a la vez, sin duplicados. Costes incrementales provisionales de madera/piedra: 4/2, 6/3, 8/4, 12/6; trabajo efectivo: 4, 6, 8, 10 ticks. Constructor reutiliza ruta de recogida, entrega y trabajo; conserva progreso durante interrupciones. La cabaña sigue disponible para dormir durante la mejora y recibe el beneficio solo al completar el nivel. Recuperación en cama: 12/15/18/21/24 energía por tick, limitada a 100; una cama por cabaña.
- Node 22.16.0: 92/92 pruebas locales mediante `node --experimental-strip-types --test --experimental-test-coverage tests/*.test.ts`; construction.ts 100% líneas/funciones, 95.71% ramas; spatial.ts 100% líneas/funciones, 95.95% ramas. TypeScript 5.8.3 estricto de módulos puros aprobado. Blobs nuevos contrastados: construction.ts dce285060aabf0179c1612fa953caf65f2790027, spatial.ts 8f5e65508316beb7935cfa4a73a5ea87fdfe846d, upgrades.test.ts 3c9ddab8eb48b5d23296e7e401a1e25803e42350.
- Sin Actions; no se ejecutó build web. API de mejora aún sin botón ni cambio visual; pendiente techo ocultable y alineación de cama/pose. Capacidad, protección climática y mantenimiento no implementados.

## Evidencia PR #19
- Botón de mejora por cabaña terminada, coste, nivel y progreso de trabajo; ocupación de una cama por reserva. Refuerzos visibles acumulativos según nivel, cama central y orientación de pose de sueño. Techo ocultable manualmente o al detectar habitante dentro; conserva las paredes y las colisiones lógicas. No amplía capacidad ni huella.
- Node 22.16.0: 95/95 pruebas locales con cobertura; construction-view.ts 100% líneas/ramas/funciones; TypeScript 5.8.3 estricto de módulos puros aprobado. Blobs verificados: construction-view.ts cb10b40a5f0f4ae332ad4d5d4a45f5c737726447 y upgrade-view.test.ts 05dfd031539d8e171c622e3672e0e655acc28a7a.
- Revisión estática de cambios Three.js y DOM; no se ha ejecutado build web ni prueba de navegador. PR en borrador por esa limitación. Sin Actions. No se afirma que la representación gráfica ya esté validada.

## Evidencia PR #20
- PR #19 confirmado integrado. Cocina opt-in mediante enableKitchen: cuatro asientos reservables, recogida de carne/fruta cruda en destinos provisionales, transporte al depósito, recogida por cocinero y preparación al llegar al fogón; cada ingrediente se convierte en una porción. Se conservan inventarios y órdenes al interrumpir el trabajo. Consumo únicamente al llegar al asiento; liberación al cambiar de actividad. Capacidad provisional de 80 porciones, acopio crudo limitado al 25% del depósito, recogida de hasta 4 unidades y traslado por cocinero de hasta 8.
- Node 22.16.0: 103/103 pruebas locales con cobertura; kitchen.ts 100% líneas/funciones y 96% ramas. TypeScript 5.8.3 estricto de módulos puros aprobado. Blobs contrastados: kitchen.ts 592b617d89f60f56e8144df2bbf5854bc758190a; world.ts 946cf814f4d1ffdc6c0647416f77df4bd65c70c5; spatial.ts 155cc4e0d973236b2dcba066e745b159ce9c0f2f; kitchen.test.ts df71fad5d3ee0119602858f040498c658c75d471. Ensayo adicional de 300 ticks con los ocho fundadores y mapa inicial: 32 porciones restantes, 60 ingredientes crudos, 58 materiales de construcción en depósito. No prueba sostenibilidad indefinida.
- Sin Actions. Modo anterior sigue por defecto hasta conectar activación y representación en interfaz. No hay caza/fauna real, cultivos o fuentes finitas de alimento aún; tampoco cocina edificable, animación sentada, combustible, caducidad ni FIFO estricto. Build web pendiente.

## Evidencia PR #21
- Cocina comunal abierta al iniciar partida, sin otorgar cabañas terminadas. Fogón con olla, cuatro asientos y estado de reservas, indicadores de porciones e ingredientes. Animaciones iniciales de comer sentado (rodillas articuladas, cuenco) y cocinar (cucharón) condicionadas a ejecución y llegada; se restauran las poses al salir. El fogón y bancos son mobiliario provisional sin colisiones físicas propias.
- Copia local Node 22.16.0: 107/107 pruebas con cobertura; kitchen-view.ts 100% líneas/ramas/funciones. TypeScript 5.8.3 estricto de módulos puros aprobado. Nuevos blobs probados: kitchen-view.ts 339cb50e2784538c1cf7b429da9290ef168774aa; kitchen-view.test.ts d7f54832bc007cb3b27d910fc0903676bf469eec.
- npm view three@0.173.0 devuelve EAI_AGAIN; no se pudo ejecutar build web ni prueba visual. PR en borrador. Sin Actions. Cocina edificable, combustible, fuentes finitas de alimento, colisiones del mobiliario y animaciones detalladas pendientes.

## Evidencia PR #22
- PR #21 confirmado integrado por el propietario. Taller opt-in en (4,-2), oficio artesano, órdenes por destinatario y herramienta, recogida y entrega física de madera/piedra, fabricación por ticks y recogida por trabajador compatible al llegar. Recetas provisionales: hacha 2 madera/2 piedra/3 ticks; pico 2/3/4; martillo 2/1/3. Hacha/pico: hasta 2 unidades extraídas por acción, respetando lote y existencias; martillo: 2 unidades de trabajo por acción, sin duplicar consumo ni saltar etapas. Sin herramienta se conserva el rendimiento anterior.
- Node 22.16.0: `node --experimental-strip-types --test --experimental-test-coverage tests/*.test.ts`: 111/111 pruebas, 0 fallos; workshop.ts 100% líneas/funciones y 95.12% ramas; reporte agregado (incluye tests) 100% líneas, 97.67% ramas, 99.01% funciones. `tsc --noEmit --strict --target ES2022 --module ESNext --moduleResolution Bundler --allowImportingTsExtensions src/simulation/*.ts src/world/*.ts src/render/*.ts` en copia local de módulos puros: aprobado. Blobs contrastados: src/simulation/workshop.ts 67de3cfae1e7aa8829c90c522e799caac531114b; src/simulation/world.ts 5bfd106af46de5c70e1beddb2c16274c78553e68; src/simulation/spatial.ts 029ddae0da35aec8dda795dccc503474a3c09363; src/simulation/haul.ts 63be9dd042efc1013645f1bdcd2ebb0f405d957b; src/simulation/construction.ts 47112c9dc8f6507ddcd052c7468131512515c333; tests/workshop.test.ts 92a71b174c11a0bbbff1d0e9b01aab0906b6b06b.
- Sin Actions. Taller y órdenes requieren activación explícita por API; falta panel, mobiliario 3D, animaciones específicas, validación del destinatario contra población en interfaz, cancelación/reasignación, desgaste y reparación. Primera orden pendiente atendida primero; sin reservas de materiales en tránsito. Build web y verificación visual pendientes.

## Evidencia PR #23
- Activa el taller comunal abierto en nuevas partidas, junto a cocina. La ficha de habitante permite encargar su herramienta compatible con profesión, con coste explícito, validación de identidad/edad y rechazo de duplicados. Panel de artesanos, órdenes, materiales, progreso y recogida. Banco de trabajo procedural, materiales acopiados, herramientas listas y equipo individual visible únicamente tras recogida; movimiento de fabricación condicionado al tick real de trabajo. El usuario debe asignar un artesano.
- Node 22.16.0: `node --experimental-strip-types --test --experimental-test-coverage tests/*.test.ts`, 115/115 pruebas, 0 fallos; workshop-view.ts 100% líneas/ramas/funciones; reporte agregado (incluye tests) 100% líneas, 97.98% ramas, 99.37% funciones. `tsc --noEmit --strict --target ES2022 --module ESNext --moduleResolution Bundler --allowImportingTsExtensions src/simulation/*.ts src/world/*.ts src/render/*.ts` en copia local de módulos puros: exit 0. Blobs probados y contrastados: workshop-view.ts c3f022bace815125702112695469a69a80d255fb; spatial.ts d108ade548ddc915aae1f9f7a34eef0dadb7af65; workshop-view.test.ts 15fb9a9ec24c2b24e6151752ed1e1ba4124964c5.
- `npm view three@0.173.0 version --fetch-retries=0 --fetch-timeout=3000`: EAI_AGAIN. No se pudo ejecutar build web ni prueba visual. Revisión estática de DOM y Three.js; PR en borrador. Sin Actions. Banco provisional sin colisiones propias; sin taller edificable, desgaste, reparación, cancelación/reasignación de órdenes ni reservas de materiales en tránsito.

## Evidencia PR #24
- PR #23 confirmado integrado. Profesión arquero, campo opt-in con dos puestos reservables, validación de acceso y protección de sus extremos contra construcción, práctica en rondas de tres acciones y recuperación de flechas simuladas en diana. Experiencia individual, nivel 1–10 (10 XP por nivel, límite 90 XP); no aumenta durante desplazamiento ni recogida. Hambre/sueño/cambio de oficio liberan puesto y conservan experiencia y ronda; prioridad de recuperación pendiente al reservar. No se simulan impactos ni combate.
- Node 22.16.0: `node --experimental-strip-types --test --experimental-test-coverage tests/*.test.ts` en copia local: 121/121 pruebas, 0 fallos; archery.ts 100% líneas/funciones, 95.35% ramas; agregado (incluye tests) 100% líneas, 97.97% ramas, 99.13% funciones. `tsc --noEmit --strict --target ES2022 --module ESNext --moduleResolution Bundler --allowImportingTsExtensions src/simulation/*.ts src/world/*.ts src/render/*.ts` en copia local de módulos puros: aprobado. Blobs contrastados: archery.ts 97331a1103c0e21d350bd2d129d3e67e7aad4127; world.ts 10a4436343e8f400af0b6c44d6f3bf33e0afc65a; spatial.ts e51232d15397f6b7f8a80ae3246f7cf22365eb29; archery.test.ts f4c2be9f93b85952e6d2f6798543a741dc306931.
- Sin Actions. Campo requiere activación explícita mediante enableArchery; todavía no se activa desde main.ts. Posiciones fijas y equipo de práctica abstracto, no fabricable; faltan dianas/modelos/animaciones 3D, reservas de espacio entre personas, campo edificable, precisión/combate y guardado. Build web no ejecutado.

## Evidencia PR #25
- Activa campo de arquería comunal inicial con dos puestos, dianas procedurales, marcadores de ocupación, representación de flechas acumuladas en cada ronda y arco visual. Pose de práctica y recogida condicionada a actividad, reserva, ejecución y ubicación. Panel de ocupación y ronda; ficha individual con XP y nivel, incluso tras cambiar de oficio. El equipo de práctica es abstracto; no requiere fabricación.
- Node 22.16.0: `node --experimental-strip-types --test --experimental-test-coverage tests/*.test.ts` en copia local: 125/125 pruebas, 0 fallos; archery-view.ts 100% líneas/ramas/funciones; agregado (incluye tests) 100% líneas, 98.23% ramas, 99.16% funciones. `tsc --noEmit --strict --target ES2022 --module ESNext --moduleResolution Bundler --allowImportingTsExtensions src/simulation/*.ts src/world/*.ts src/render/*.ts` en copia local de módulos puros: exit 0. Blobs contrastados: archery-view.ts ed34f27426aba43841010c6a534f7976eabc5b76; archery-view.test.ts 55131bc1859f27f50a1a16c8be37fb5b76d7efeb.
- `npm view three@0.173.0 version --fetch-retries=0 --fetch-timeout=3000`: EAI_AGAIN. No build web ni prueba de navegador; código Three.js/DOM revisado estáticamente. PR en borrador, sin Actions. No hay trayectoria visual de vuelo, impactos, precisión, combate, equipo fabricable, campo edificable ni colisiones de mobiliario.

## Evidencia PR #26
- PR #25 confirmado integrado. Profesión guerrero de mazo, campo opt-in con dos puestos reservables, validación de rutas y protección de las celdas de práctica y muñeco. Cuatro acciones de práctica por ronda y recuperación del muñeco al llegar. Experiencia individual independiente de arquería; niveles 1–10 (10 XP por nivel, máximo 90 XP). No se obtiene XP caminando ni restableciendo el muñeco. Interrupciones liberan el puesto sin perder la experiencia ni el estado de la ronda.
- Node 22.16.0: `node --experimental-strip-types --test --experimental-test-coverage tests/*.test.ts` en copia local: 131/131 pruebas, 0 fallos; mace.ts 100% líneas/funciones, 95.35% ramas; agregado (incluye tests) 100% líneas, 98.05% ramas, 98.96% funciones. `tsc --noEmit --strict --target ES2022 --module ESNext --moduleResolution Bundler --allowImportingTsExtensions src/simulation/*.ts src/world/*.ts src/render/*.ts` en copia local de módulos puros: aprobado. Blobs contrastados: world.ts 4dc721d4c3fac64e9b9699a50e81ebd6a7c1b49d; spatial.ts 017b4d7eda7eb66c6c8fb5b54bd894dacb43e02b; mace.ts 8888f495a3ec3c3d157bb10edbd47a261f53dd5d; mace.test.ts 5f0fc8d6a4d684b2be887f3b43964395cc060fb4.
- Sin Actions. Campo requiere enableMace; todavía no se activa desde main.ts. Muñeco y equipo de práctica abstractos, recuperación sin materiales; no se simula combate. Faltan geometría, animaciones, equipamiento fabricable, campo edificable, persistencia y build web.

## Evidencia PR #27
- PR #25 y #26 confirmados integrados. Activa campo comunal de mazo, dos muñecos procedurales con inclinación según ronda, marcadores de reserva, mazo visual, poses de práctica/reajuste y ficha individual de XP y nivel. No hay combate ni fabricación del equipo de práctica.
- Tres pruebas nuevas en tests/mace-view.test.ts para reserva y ubicación, presentación de XP y poses, y convivencia de instalaciones con práctica real. En esta sesión no se ha ejecutado la suite local: no se dispone de una copia completa del repositorio en el entorno de ejecución. Se revisó estáticamente la conexión de imports, HUD y animaciones. Build web y navegador pendientes. Sin Actions; PR en borrador. El resultado de 131 pruebas indicado en PR #26 es evidencia histórica de ese PR, no una nueva ejecución.

## Evidencia PR #28
- PR #27 confirmado integrado por el propietario. Fauna inicial determinista de hasta 12 animales (conejos, ciervos y jabalíes), posiciones alcanzables, desplazamiento discreto y reservas exclusivas. La captura es abstracta; la recogida posterior consume existencias finitas de carne, respeta capacidad y conserva el inventario. Sin reaparición automática. Al habilitar fauna mediante enableFauna (requiere cocina), los cazadores dejan de generar carne en destinos provisionales y se dirigen a animales; mantienen la entrega al depósito y se liberan reservas por necesidades o cambios de oficio. Protección de posiciones de fauna al colocar cabañas.
- Copia local parcial con navegación, terreno e inventario contrastados: Node 22.16.0, `node --experimental-strip-types --test --experimental-test-coverage tests/fauna.test.ts`: 5/5 pruebas, 0 fallos; fauna.ts 100% líneas, 96% ramas, 90% funciones. TypeScript 5.8.3 estricto de los módulos copiados: exit 0. Blobs probados y verificados: fauna.ts 23e31ad7e5b4f8b77ed66a27ab61b59013f52871; fauna.test.ts 3314b93e266ad3ecd791b29561826bb0e7882ae3. Tres pruebas adicionales de integración espacial escritas, no ejecutadas. No se dispone de checkout completo por bloqueo DNS de GitHub; no se afirma que la suite acumulada ni la integración completa hayan pasado.
- Sin Actions. PR en borrador por validación de integración pendiente. La fauna sigue desactivada por defecto en la interfaz; modelos 3D, animación, huida, depredadores, reproducción, pesca, domesticación, sostenibilidad de alimentación y persistencia pendientes. Balance provisional: 4/12/8 unidades de carne por especie (conejo/ciervo/jabalí).
