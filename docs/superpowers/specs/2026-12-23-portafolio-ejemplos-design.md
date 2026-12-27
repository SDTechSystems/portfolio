# Portafolio como catálogo de ejemplos: diseño

Aprobado por el dueño el 23 de diciembre de 2026.

**Para qué:** que una persona, empresa o profesional vea primero lo que más se pide (páginas web), luego la marca y luego el software, y que cada proyecto se entienda como un ejemplo de lo que se puede encargar.

**Qué se ve**
- **Inicio:** Páginas web, Marcas, Software a medida y luego lo demás. AuditorTech abre el bloque de software. El menú y el botón de la portada siguen el mismo orden.
- **Software actual:** sin estado, versión, fecha ni avance. Cada ficha explica qué se puede adaptar. Se conservan los límites reales (por ejemplo, sin facturación DIAN).
- **Cinco ejemplos nuevos con demo en español e inglés:** agenda de citas, cotizaciones y cobros, órdenes de servicio, restaurante con mesas y cocina, finanzas personales.
- **Cinco páginas nuevas en `/muestras/`:** Pompón (tienda con inventario, cupón, pago simulado y panel), Villa Serena (inmobiliaria con buscador y panel), Fósforo (menú QR y arma tu pizza), Hacienda Magnolia (reservas con calendario), Castelar (sitio corporativo con blog).

**Reglas**
- Negocios, personas, precios y pagos ficticios, y dicho en pantalla. Nada se cobra ni se envía.
- El sitio es estático. La "base de datos" de las páginas vive en `localStorage` del visitante y se puede reiniciar. Las demos de software siguen en memoria.
- Los ejemplos nuevos se presentan como ejemplos, nunca como productos entregados.
- Fotos generadas con ElevenLabs, sin textos, logos ni menores de edad.

**Fuera de alcance:** servidor real, pasarela de pago y cambios en el roadmap de AuditorTech.

**Enfoques:** (1) sitio estático con datos en el navegador: **elegido**, se puede tocar todo y no cuesta ni guarda datos de nadie; (2) base de datos real en la nube: descartado, exige mantenimiento y expone datos de visitantes; (3) solo capturas: descartado, no deja probar.
