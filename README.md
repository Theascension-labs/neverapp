# Neverapp

**Lo que hay en tu nevera y lo que falta, en el móvil. Gratis.** Se acaba la leche, pasa sola a la lista, y lo ven todos los de casa. Sin cuentas.

Creado por [ASCENSION](https://www.theascension-group.com).

**Para usarla, abre en tu móvil: <https://neverapp.theascension-group.com/>**

| Tu nevera | Apuntar | La compra |
|---|---|---|
| ![Nevera](docs/capturas/nevera.jpg) | ![Apuntar](docs/capturas/apuntar.jpg) | ![Compra](docs/capturas/compra.jpg) |

## Qué hace

- **Apunta como quieras:** escríbelo («leche y 6 huevos»), díctalo, pasa el código de barras o haz una foto.
- **Lo que no puede faltar:** márcalo como favorito y, si queda poco, va solo a la lista.
- **En casa, todos a una:** invita con un código o un mensaje. Lo que cambia uno lo ven los demás, y puede llegarles un aviso.
- **Fotos de las baldas,** para mirarlas en el súper.
- **Funciona sin cobertura** y se actualiza sola.

## Qué necesitas

Un móvil con el navegador al día. Está pensada para el **iPhone**, desde la pantalla de inicio.

Para que una IA saque la lista de una foto hace falta un iPhone con Apple Intelligence, con un atajo que se añade desde la app, o la app de IA que ya uses. Sin IA, todo lo demás funciona igual.

## Cómo se instala

1. Abre <https://neverapp.theascension-group.com/> en **Safari**, toca compartir y «Añadir a pantalla de inicio».
2. Ábrela desde su icono y di quién eres.
3. Toca el **+** y mete lo que tienes.

<details>
<summary>Verlo con dibujos, y cómo invitar a los de casa</summary>

![Cómo se instala](docs/como-se-instala.png)

</details>

## Privacidad

Lo que apuntas se queda en tu móvil. No hay publicidad ni estadísticas.

- **Si compartes la nevera,** los cambios, las fotos y los avisos viajan cifrados por un buzón en Cloudflare ([`buzon/`](buzon/buzon.js)). La llave va en la invitación y el buzón no la tiene: guarda sobres cerrados y los borra a los 60 días sin usarse.
- **Al pasar un código de barras** se pregunta por su número a [Open Food Facts](https://es.openfoodfacts.org).
- **Una foto solo va a una IA** si tú lo pides, y a la que hayas elegido.

Entero, en [Privacidad y aviso](https://neverapp.theascension-group.com/privacidad.html).

## Qué no hace

- No sabe lo que gastas si no se lo dices.
- No conoce todos los productos: los nombres salen de una base de datos que rellena la gente. Los que no conoce, se los dices una vez y los aprende.
- No sirve para alergias ni caducidades: ahí manda la etiqueta.
- No recupera lo que borres: si quitas el icono, se va lo apuntado. Guarda una copia.
- Va sin garantías y sin soporte.

## Cómo está hecha

HTML, CSS y JavaScript, sin dependencias que instalar ni nada que compilar.

| Archivo | Qué es |
|---|---|
| `app.js`, `gestos.js`, `estilo.css` | Las pantallas |
| `datos.js` | Los datos en el móvil y el reparto cifrado entre los de casa |
| `palabras.js`, `dibujos.js` | Entender «dos yogures y media docena de huevos», y sus dibujos |
| `escaner.js` | La cámara y los códigos de barras |
| `avisos.js`, `sw.js` | Los avisos, abrir sin cobertura y actualizarse |
| `buzon/` | El buzón de Cloudflare |

**Para verla en tu ordenador:** `python3 -m http.server 8000` en esta carpeta y abre <http://localhost:8000>. Compartir no funciona ahí, porque el buzón solo admite la dirección publicada.

**¿Quieres montar la tuya?** Publica una copia, sube tu propio buzón con `npx wrangler deploy` (pon tu dirección en `ORIGENES`, en `wrangler.jsonc`) y cambia el nuestro por el tuyo en `datos.js` y en `index.html`.

## Licencia

[MIT](LICENSE): puedes usarla, cambiarla y compartirla. Lleva piezas de otras personas, con su licencia, en [LICENCIAS.md](LICENCIAS.md).

Neverapp no tiene relación con Apple ni con Open Food Facts.
