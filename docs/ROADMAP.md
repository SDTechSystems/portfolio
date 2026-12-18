# Guía del Roadmap de AuditorTech

Página pública: [español](https://sdtechsystems.dev/es/auditortech/roadmap/) e [inglés](https://sdtechsystems.dev/en/auditortech/roadmap/). La leen clientes, desarrolladores y el equipo. Todo su contenido está en `src/data/roadmap.ts`.

## Regla principal

**El roadmap solo se edita cuando el dueño lo pide.** Terminar una función, unir un cambio o encontrar una idea en otro repositorio no autoriza a publicarla. Si algo parece faltar, se propone en el chat y se espera su respuesta. Este repositorio es público: no subas a GitHub, ni en una rama, ideas que el dueño no haya aprobado.

## Los cuatro estados

| `status` | En la página | Cuándo usarlo |
|---|---|---|
| `proceso` | Próximamente | Ya se decidió hacerlo o se está construyendo |
| `revision` | En revisión | Ya funciona y se está probando |
| `idea` | Nuevas ideas | Se está evaluando, sin compromiso |
| `publicado` | Ya disponible | Ya está en la app. Lleva `date` |

## Agregar o mover una novedad

1. Agrega un elemento a la lista, o cambia el `status` del que ya existe. Conserva su `id`.
2. Escribe `title` y `text` en español y en inglés. Título de 2 a 6 palabras; texto de una frase sobre lo que gana el cliente.
3. Si ya está publicado, pon `date` (`AAAA-MM-DD`) con el día real en que entró a la app y quita `eta`. Si no conoces el día, pregúntalo.
4. Si está pendiente, no pongas fecha: la página ya dice "Próximamente", "En pruebas" o "En evaluación". Usa `eta` solo si el dueño da una ("Enero de 2027").
5. Si se cobra aparte, pon `paid: true`. La etiqueta "Función opcional de pago" sale sola.
6. Cambia `roadmapUpdated` a la fecha de hoy.
7. Ejecuta `npm run build` y `npm run test:demos`. La compilación se detiene si falta un idioma o una fecha.
8. Muestra el texto al dueño antes de subirlo a GitHub. Subirlo a `main` lo publica.

```ts
{ id: 'multiusuario-en-linea', status: 'proceso', paid: true,
  title: { es: 'Multiusuario en línea', en: 'Online multi-user' },
  text: { es: 'Tu equipo conectado al mismo tiempo, cada quien desde su dispositivo.', en: 'Your team connected at the same time, each on their own device.' } },
```

## Cómo redactar

Cuenta lo que gana el cliente, no lo que hicimos por dentro ni lo que gana SD Tech.

| En lugar de | Escribe |
|---|---|
| Agregar funciones de pago | El nombre de la función y su beneficio, con `paid: true` |
| Límites al uso gratis | No lo publiques por tu cuenta: consulta con el dueño cómo comunicarlo |
| Se corrigió un error que afectó datos | Consulta con el dueño cómo avisar a los afectados |
| Refactor de la base de datos | La app abre más rápido (solo si es cierto) |

- **Transparencia:** suavizar el tono no es ocultar. Lo que cuesta aparte siempre lleva `paid: true`. Si algo gratis va a pasar a ser de pago, hay que decirlo con claridad a los clientes.
- Solo se publica lo que es cierto. No prometas fechas ni resultados.
- Habla de "tú" al cliente y de "nosotros" como empresa.

## Lo que nunca va aquí

- Nombres o datos de clientes, probadores o empleados.
- Fallas de seguridad o detalles que ayuden a aprovecharlas.
- Estrategia de precios, ingresos, proveedores o notas internas.
- Números de issues o enlaces a repositorios privados.
