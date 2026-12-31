# El Tranvía Café: página de producto con movimiento y 3D — diseño

Aprobado por el dueño el 31 de diciembre de 2026 (producto: café; lo que más le importa: el efecto 3D y el movimiento del producto mientras la página avanza).

**Para qué:** que un cliente que llega a Páginas vea una muestra "de impacto" —el producto como protagonista, en 3D y en movimiento— y entienda que puede encargar algo así. La referencia fue un reel de una página de batidos; esta muestra no debe parecer una copia.

**Ajuste del dueño el mismo día:** el producto debe verse como render 3D fotorrealista de alta calidad, igual que en la referencia; en Colombia el café frío se sirve casi siempre en vaso plástico transparente, y el café de especialidad en bolsa también se vende mucho. Se descarta la lata dibujada por la página.

**Qué se ve** (`/muestras/el-tranvia/`, en español, sobre la marca El Tranvía Café de la sección Marcas)
- **Entrada:** el nombre de la marca en grande y granos que caen; dura poco más de un segundo.
- **Portada:** una bebida de café en vaso transparente, render fotorrealista, al centro, con su salpicadura. Se inclina en 3D con el puntero (o con el celular) y flota suave. Granos, cerezas de café, hojas y los ingredientes de esa bebida flotan alrededor a distintas profundidades (los lejanos, borrosos) y se mueven con el puntero y el scroll. El adhesivo del vaso lleva el símbolo de la marca.
- **Bebidas como líneas de tranvía:** Línea 1 Cold brew, 2 Arequipe, 3 Mora, 4 Mandarina tonic, 5 Coco. Al cambiar de línea el vaso sale girando y entra el nuevo; el fondo, los textos, los botones y los ingredientes flotantes pasan a la paleta de esa bebida.
- **El vaso acompaña el recorrido:** al bajar se desplaza a un lado para dejar sitio a «A tu gusto» (tamaño, leche, dulce y cantidad, con el precio al instante y pedido por WhatsApp de muestra).
- **Café de especialidad en bolsa:** tres orígenes (Huila, Nariño, Sierra Nevada), cada uno con su bolsa fotorrealista que se inclina en 3D, notas de sabor, molienda y tamaño con precio.
- **Después:** la carta con las cinco bebidas, una franja con foto de la finca y un cierre con el logo gigante.

**Reglas**
- Negocio, precios y pedidos ficticios y dicho en pantalla; nada se envía ni se cobra (mismo aviso que las demás muestras).
- Con «reducir movimiento» el vaso queda quieto, sin flotar ni inclinarse; cambiar de bebida sigue funcionando. Sin JavaScript se lee todo el contenido.
- Ligera en celular: sin librerías nuevas, animación en pausa fuera de pantalla, imágenes en WebP.
- Imágenes sin textos, logos ni personas. El símbolo del adhesivo y los textos de las etiquetas los pone la página, así que se leen nítidos.
- Se usa con teclado: las bebidas y los orígenes son botones.

**Fuera de alcance:** marca nueva en Marcas, versión en inglés de la muestra (la tarjeta del portafolio sí va en los dos idiomas), carrito o pago, y cambios en las demás muestras.

**Enfoques**
1. **Renders fotorrealistas recortados, en capas con profundidad, inclinación 3D y transiciones: elegido** tras el ajuste del dueño. Es lo que da el aspecto de la referencia; pesa poco y no agrega dependencias. Contra: el producto no da la vuelta completa, se inclina y entra o sale girando.
2. **Producto dibujado en 3D por la propia página:** gira de verdad, pero se ve como dibujo limpio y no como foto. Descartado por el dueño.
3. **Secuencia de fotos o video de un giro real, o un modelo 3D con una librería:** varios megas por producto o una dependencia nueva, y generar giros consistentes sin texto es poco fiable. Descartado.

**Queda al criterio de quien construye:** paletas exactas por bebida, textos, número de elementos flotantes y curvas de animación.
