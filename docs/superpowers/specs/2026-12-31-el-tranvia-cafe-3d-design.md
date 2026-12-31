# El Tranvía Café: página de producto con movimiento y 3D — diseño

Aprobado por el dueño el 31 de diciembre de 2026 (producto: café; lo que más le importa: el efecto 3D y el movimiento del producto mientras la página avanza).

**Para qué:** que un cliente que llega a Páginas vea una muestra "de impacto" —el producto como protagonista, en 3D y en movimiento— y entienda que puede encargar algo así. La referencia fue un reel de una página de batidos; esta muestra no debe parecer una copia.

**Qué se ve** (`/muestras/el-tranvia/`, en español, sobre la marca El Tranvía Café de la sección Marcas)
- **Entrada:** el nombre de la marca en grande y granos que caen; dura poco más de un segundo.
- **Portada:** una lata de café en 3D al centro. Gira sola despacio, se puede arrastrar para girarla y se inclina con el puntero. Granos, cerezas de café, hojas y las notas de sabor del origen flotan alrededor a distintas profundidades (los lejanos, borrosos) y se mueven con el puntero y el scroll.
- **Orígenes como líneas de tranvía:** Línea 1 Huila, 2 Nariño, 3 Sierra Nevada, 4 Tolima. Al cambiar de línea la lata da una vuelta completa y cambia de etiqueta a mitad del giro; el fondo, los textos, los botones y las notas flotantes pasan a la paleta de ese origen.
- **La lata acompaña el recorrido:** al bajar se desplaza a un lado para dejar sitio a «A tu medida» (molienda, tamaño, frecuencia y cantidad, con el precio al instante y pedido por WhatsApp de muestra) y luego al otro lado, donde se le levanta la tapa y se ven los granos mientras aparecen los tres pasos del grano a la lata.
- **Después:** la carta con las cuatro latas (cada una gira al pasar el puntero o al entrar en pantalla), una franja con foto de la finca y un cierre con el logo gigante.

**Reglas**
- Negocio, precios y pedidos ficticios y dicho en pantalla; nada se envía ni se cobra (mismo aviso que las demás muestras).
- Con «reducir movimiento» la lata queda quieta, sin flotar ni girar sola; cambiar de origen sigue funcionando. Sin JavaScript se lee todo el contenido.
- Ligera en celular: sin librerías nuevas, animación en pausa fuera de pantalla, imágenes en WebP.
- Imágenes sin textos, logos ni personas. El texto de la etiqueta lo dibuja la página, así que se lee nítido.
- Se usa con teclado: los orígenes son botones; la lata también gira con las flechas.

**Fuera de alcance:** marca nueva en Marcas, versión en inglés de la muestra (la tarjeta del portafolio sí va en los dos idiomas), carrito o pago, y cambios en las demás muestras.

**Enfoques**
1. **Lata dibujada en 3D por la propia página (lienzo 2D, sin librerías): elegido.** La etiqueta gira de verdad, cada origen tiene su etiqueta con texto real, pesa muy poco y no agrega dependencias. Contra: se ve como render limpio, no como foto; se compensa con sombreado, brillos y los elementos fotográficos alrededor.
2. **Fotos recortadas en capas, inclinadas con CSS** (lo que hace el reel): más fotográfico, pero el producto es plano y solo "se inclina"; no gira. Se usa solo para lo que flota alrededor.
3. **Secuencia de fotos o video de un giro real, o un modelo 3D con una librería:** más realista, pero varios megas por origen o una dependencia nueva, y generar giros consistentes sin texto es poco fiable. Descartado.

**Queda al criterio de quien construye:** paletas exactas por origen, textos, número de elementos flotantes y curvas de animación.
