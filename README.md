# PRIMAL TRIBE: Origins

Simulador 3D de asentamientos prehistóricos creado por Gian Sandoval. Candidato **1.0.0-rc.1**: supervivencia, habitantes autónomos, construcción, familias, defensa, comercio, cinco etapas tecnológicas, aprendizaje y exploración.

## Jugar y desarrollar

El juego funciona localmente sin cuenta. Las partidas se guardan en IndexedDB y se pueden exportar/importar; la cuenta Firebase permite copias manuales por UID, no sincronización automática. La versión candidata aún no acredita aceptación visual o publicación en Firebase.

Requiere Node.js >=24.12.0. Desde la raíz del repositorio: `npm install` (o `npm ci` si existe lockfile), `npm run dev`, `npm run check`, `npm run test:coverage`, `npm run build`. El dueño puede usar GitHub Actions y Cloud Shell sin instalar npm en su Mac corporativa.

## Arquitectura y alcance

Simulación determinista TypeScript separada de Three.js, actualización por ticks, navegación física e inventarios. Construcciones y personajes procedurales. Las profesiones y las instalaciones de supervivencia tienen comportamiento y persistencia. No se incluye multijugador, campaña completa ni todos los objetivos del GDD.

## Integración y publicación

Game CI automático para PR a main; protección exige verify. Pruebas de Firebase en emuladores obligatorias. No hay despliegue automático. El workflow manual **Prepare Firebase release candidate** empaqueta el build raíz, reglas, índices y sumas SHA-256 para Cloud Shell. La configuración web Firebase debe estar en las variables/secrets VITE_FIREBASE_* del repositorio. El workflow no necesita claves administrativas ni acceso de escritura a Firebase.

- [Guía de publicación y checklist](docs/RELEASE.md)
- [Diseño del juego](docs/GAME_DESIGN.md)
- [Roadmap y evidencia](docs/ROADMAP.md)
- [Persistencia y seguridad](docs/PERSISTENCE.md)
- [Reglas de desarrollo](AGENTS.md)

La antigua publicación manual de GitHub Pages se conserva como alternativa de preview, no como despliegue automático. Firebase Hosting se publica únicamente con autorización expresa y destino verificado.
