# Panel de tienda a medida: diseño

Aprobado por el dueño el 23 de diciembre de 2026, como demo para el portafolio.

**Para qué:** que un cliente pruebe cómo sería manejar su propia tienda (productos, banners y páginas) sin llamar a nadie, y pida la suya.

**Qué se ve**
- `/muestras/pompon/panel/`: panel de la tienda Pompón con la tienda al lado, en celular o computador, que muestra cada cambio al instante.
- **Productos:** crear, duplicar, ordenar, ocultar y eliminar; foto propia, precio, oferta, categoría, tallas y unidades.
- **Banners:** foto, texto, botón, diseño, orden y fechas de inicio y fin.
- **Páginas:** crear, ocultar y eliminar páginas; agregar, ordenar, ocultar y editar bloques listos (sin diseño libre).
- **Pedidos:** cambiar el estado. **Apariencia:** colores, esquinas, logo, mensaje superior y pie.
- **Borrador y publicar:** la tienda solo cambia al publicar. Se puede deshacer, descartar y volver a una versión publicada.

**Reglas**
- Todo se guarda en el navegador del visitante, con aviso visible y botón para volver al ejemplo.
- Las unidades y los pedidos son datos vivos: cambian de inmediato, no esperan a publicar. El panel lo dice.
- Lo que escribe el visitante se muestra como texto, nunca como HTML. Los enlaces se eligen de una lista.
- Sin fotos nuevas de ElevenLabs.

**Enfoques:** (1) la tienda se dibuja desde un documento de contenido y la vista previa es la misma tienda en modo borrador: **elegido**, lo que se ve es lo que se publica; (2) vista previa imitada dentro del panel: descartado, dos plantillas que se desalinean; (3) servidor real: fuera de alcance, se construye y cotiza aparte para cada cliente.

**Fuera de alcance:** cuentas de usuario, servidor, pasarela de pago, cancelaciones y diseño libre.
