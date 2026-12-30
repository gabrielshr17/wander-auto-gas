# Historial de cambios

Todos los cambios importantes del sitio web de Wander Auto Gas se registran aquí.

## [Sin publicar]

### Cambiado
- La calculadora de ahorro ahora usa **galones** (como se vende el combustible en República Dominicana) e incluye un campo editable para el consumo extra del GLP.
- Los precios de referencia se actualizaron al período del 19 al 25 de diciembre de 2026 (gasolina regular RD$ 317.50/gal y GLP RD$ 135.20/gal), con aviso de que cambian cada semana.
- El ejemplo principal del inicio y la calculadora se generan automáticamente desde `business.json`, así que todas las cifras coinciden siempre.
- Todo el texto se corrigió a español dominicano usando "tú" de forma uniforme, con un titular más claro y sin errores tipográficos.
- La tabla de precios ahora se apila en tarjetas fáciles de leer en teléfonos y no requiere desplazar de lado.
- El menú móvil ahora se usa por debajo de 1024 px para evitar que los enlaces se amontonen en tabletas, se cierra al elegir una opción o al presionar Escape, y el logo tiene mejor tamaño.
- El botón de tema claro/oscuro ahora usa íconos de sol y luna y respeta la preferencia del sistema hasta que el visitante elija otra opción.
- El contraste de texto y formularios se ajustó tanto en modo claro como en modo oscuro para cumplir WCAG 2.2 AA.
- Las fuentes ahora se incluyen localmente en el sitio sin depender de servidores externos.

### Agregado
- Actualización semanal automática de precios de combustible en `data/fuel.json` con validación de rango, variación máxima de 15% y semana vigente (`src/fuel.ts`, `npm run precios`), publicación en GitHub Pages mediante `.github/workflows/publish.yml` y etiqueta `noindex` mientras `isSample` esté en `true`.
- Archivo único `business.json` para actualizar teléfono, WhatsApp, correo, horario, dirección, precios de combustible y tarifas desde un solo lugar.
- Aviso automático de "precios de ejemplo" mientras `isSample` esté en `true`, y ocultamiento automático de la línea de dirección si se deja vacía.
- Validación de teléfonos dominicanos (809, 829 y 849) con mensaje listo para WhatsApp.
- Barra rápida fija en teléfonos para llamar o ir a cotizar sin cubrir el contenido.
- Versión imprimible en PDF (`dist/wander-auto-gas.pdf`) con las preguntas frecuentes abiertas y sin encabezados superpuestos.
- Pruebas automáticas de la calculadora, del formulario y del sitio completo en navegador.

### Eliminado
- Se retiraron afirmaciones no verificadas (cantidad de vehículos convertidos, dirección fija, menciones de certificación y legalidad como hecho) para mantener el contenido honesto y verificable.
