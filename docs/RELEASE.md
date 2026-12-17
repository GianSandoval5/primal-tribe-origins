# Candidato 1.0.0-rc.1

## Evidencia y puertas de salida

- [x] PR #86 integrado en 1fa115428b407aadd2ff87bba472124c7e068492; [Game CI](https://github.com/GianSandoval5/primal-tribe-origins/actions/runs/49948035703) completado: TypeScript, suite con 98.94% líneas / 93.35% ramas / 93.90% funciones, build, emuladores Auth/Firestore y artefacto.
- [ ] CI del PR de preparación (#87) aprobado.
- [ ] Paquete generado manualmente desde main con configuración Firebase web completa, SHA exacto y sumas verificadas.
- [ ] Confirmar proyecto y sitio Hosting en consola; Google/correo habilitados y dominio Hosting autorizado.
- [ ] Revisar reglas/índices de producción y autorización del propietario antes de aplicar cambios.
- [ ] Preview de Hosting, comprobar WebGL en escritorio y móvil, controles, ausencia de errores en consola; medir FPS/tick/llamadas con 8 habitantes y en partida avanzada.
- [ ] Guardar, recargar y exportar/importar durante construcción y una expedición; probar archivo inválido sin sobrescribir.
- [ ] Con dos cuentas de prueba propias, confirmar registro/login Google y correo, subida y recuperación de copia en ranura vacía, separación UID, cambio de cuenta y conflicto de revisión. No usar partidas de terceros.
- [ ] Smoke integral del juego: construir, transportar, comer, dormir, familias, defensa, comercio, metalurgia, agua, escuela y logros.
- [ ] Aprobar publicación live y verificar URL real. Solo entonces considerar etiqueta 1.0.0 estable.

No se declara completado el GDD ni se garantizan métricas no medidas. Guardados locales siguen ligados al navegador/origen, no a UID; exportar antes de cambiar de dominio. No hay sincronización automática.

## Preparación sin npm en el Mac

1. Tras merge y CI verde, abrir Actions → Prepare Firebase release candidate → Run workflow en main. Requiere API_KEY, AUTH_DOMAIN, PROJECT_ID y APP_ID; opcionales STORAGE_BUCKET, MESSAGING_SENDER_ID, MEASUREMENT_ID. No introducir cuentas de servicio ni contraseñas. El workflow no despliega. Descargar el ZIP del artefacto con SHA completo.
2. Abrir Google Cloud Shell en la cuenta propietaria, subir el ZIP y extraerlo en una carpeta nueva. Desde la raíz de usuario (`~`) en una terminal nueva:

```sh
mkdir -p ~/primal-release-rc1
cd ~/primal-release-rc1
# Sustituir ARCHIVO.zip por el nombre exacto del ZIP subido a Cloud Shell.
unzip ~/ARCHIVO.zip
sha256sum -c SHA256SUMS
cat release.json
```

3. En la misma terminal, dentro de `~/primal-release-rc1`, confirmar identidad y destino mediante Firebase CLI (si no está disponible, instalarla en Cloud Shell, no en la Mac). Sustituir PROJECT_ID por el valor exacto de release.json; no continuar si no coincide con el proyecto de consola.

```sh
firebase login --no-localhost
firebase projects:list
firebase hosting:sites:list --project PROJECT_ID
```

## Publicación autorizada

No ejecutar los comandos de esta sección hasta confirmar proyecto/sitio y autorización. La configuración contiene Hosting del sitio predeterminado; si hay múltiples sitios, verificar/ajustar el destino antes de publicar. Revisar reglas actuales; respaldar una copia antes de aplicar las versionadas. Las reglas/índices afectan a toda la base de datos del proyecto, no solo al preview.

En la misma terminal y carpeta del paquete, con aprobación para reglas:

```sh
firebase deploy --only firestore:rules,firestore:indexes --project PROJECT_ID
```

Crear preview solo con aprobación (publica una URL accesible, no el canal live):

```sh
firebase hosting:channel:deploy rc1 --expires 7d --project PROJECT_ID
```

Autorizar su dominio en Authentication si se usa para pruebas de cuenta. Completar el checklist. Tras aprobación final, en la misma carpeta:

```sh
firebase deploy --only hosting --project PROJECT_ID
```

Usar la URL devuelta por el CLI y comprobarla. Para rollback de Hosting, seleccionar la versión previa en Firebase Console; no revierte reglas ni escrituras Firestore. No borrar partidas o reglas ni revertirlas sin revisar impacto. No se requiere Blaze para preparar el paquete; comprobar cuotas del plan antes de operar.

## Alcance pospuesto

Campañas, multijugador, niebla de guerra, combate detallado, desgaste, epidemias, animaciones avanzadas y optimización de poblaciones grandes. Se consideran futuras versiones, no bloqueos nuevos salvo fallos de aceptación.
