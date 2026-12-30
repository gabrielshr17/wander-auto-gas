# 003 Precios de combustible actualizados cada semana

Estado: pendiente de aprobación.

## Historia

Como dueño de Wander Auto Gas, quiero que la web muestre los precios de la semana sin tocar nada, para que el cálculo de ahorro no quede desfasado.

## Fuente

- Portada oficial del MICM, `https://micm.gob.do/`, bloque "Precios actualizados correspondientes a la semana del ...". Responde 200 a los servidores de GitHub (probado el 30 de diciembre de 2026).
- La fuente anterior, `combustibles.do`, respondía 403 a GitHub y se descartó.
- Se hace una petición por ejecución.

## Requisitos

1. Los precios pasan de `business.json` a `data/fuel.json`: `regular`, `glp`, `weekStart`, `weekEnd`. La etiqueta de fecha se genera a partir de las fechas.
2. `scripts/update-fuel.ts` lee la página, extrae gasolina regular, GLP y la semana, valida y escribe `data/fuel.json`.
3. Validaciones: regular entre 150 y 600, GLP entre 80 y 300, ningún precio cambia más de 15 % respecto al guardado, y la semana leída incluye la fecha de hoy en Santo Domingo.
4. Si algo falla, el script termina con error, no escribe nada y la web publicada se queda como estaba. GitHub avisa por correo.
5. Flujo de GitHub Actions: sábado y domingo a las 14:00 UTC, a mano, y en cada cambio en `main`. Pasos: actualizar precios (no en los cambios de `main`), pruebas, generar web y PDF, publicar en GitHub Pages.
6. Si `data/fuel.json` cambió, el flujo lo guarda con un commit en `main`. Es la única excepción a la regla de no escribir en `main`, limitada a ese archivo.
7. Mientras `isSample` sea `true`, la web publicada lleva `noindex` para que no salga en buscadores.

## Publicación

- Repositorio público `gabrielshr17/wander-auto-gas` (GitHub Pages gratis lo exige).
- Queda público todo lo versionado: código, especificaciones, diseño y logos.
- La web sale con datos de ejemplo (teléfono, correo, precios de servicios, garantía) y los avisos que ya lo indican.

## Criterios de aceptación

- Con una página de prueba válida, `data/fuel.json` queda con los precios y la semana correctos.
- Semana vieja, precio fuera de rango, salto mayor de 15 % o página sin los datos: error y archivo intacto.
- La web y el PDF muestran los precios y la fecha de `data/fuel.json`.
- Una ejecución manual del flujo en GitHub termina en verde y la web publicada responde.

## Archivos

`data/fuel.json`, `business.json`, `scripts/build.ts`, `scripts/update-fuel.ts`, `src/fuel.ts`, `src/fuel.test.ts`, `.github/workflows/publish.yml`, `README.md`, `CHANGELOG.md`.

## Tareas

1. Extracción y validación con pruebas primero (`src/fuel.ts`).
2. Mover los precios a `data/fuel.json` y ajustar la generación.
3. Flujo de publicación.
4. Crear el repositorio, publicar y comprobar una ejecución real.

## Riesgos

- Si la fuente cambia de formato o bloquea a GitHub, los precios dejan de actualizarse hasta corregirlo.
- GitHub desactiva las tareas programadas tras 60 días sin actividad; el commit semanal debería evitarlo.
