/* Todo lo que se lee y se oye. Para cambiar una frase, cámbiala aquí. */
const COLORES = {
  rojo: { pinta: '#E5342B', m: 'rojo', f: 'roja', en: 'red' },
  azul: { pinta: '#2F7DE1', m: 'azul', f: 'azul', en: 'blue' },
  verde: { pinta: '#37A84A', m: 'verde', f: 'verde', en: 'green' },
  amarillo: { pinta: '#FFCD0A', m: 'amarillo', f: 'amarilla', en: 'yellow' }
};
const COSAS = {
  pelota: { g: 'f', es: 'pelota', en: 'ball' },
  taza: { g: 'f', es: 'taza', en: 'cup' },
  zapato: { g: 'm', es: 'zapato', en: 'shoe' },
  globo: { g: 'm', es: 'globo', en: 'balloon' },
  libro: { g: 'm', es: 'libro', en: 'book' },
  pez: { g: 'm', es: 'pez', en: 'fish' }
};
/* Cada ronda: tres cosas que se piden, las que confunden de día y la que Xhan trae de más en la noche. */
const RONDAS = [
  { pide: ['pelota-rojo', 'taza-azul', 'zapato-verde'], otras: ['taza-amarillo', 'zapato-rojo', 'pelota-azul'], demas: 'pelota-azul' },
  { pide: ['globo-amarillo', 'pez-azul', 'libro-rojo'], otras: ['libro-verde', 'globo-rojo', 'pez-amarillo'], demas: 'globo-rojo' }
];
const FRASES = {
  hola: { es: 'Soy Xhan. Llevo recados entre el día y la noche.', en: 'I’m Xhan. I carry messages between day and night.' },
  empieza: { es: 'Toca lo que pide Solovino. Yo se lo llevo a Muni.', en: 'Tap what Solovino asks for. I’ll take it to Muni.' },
  noche: { es: 'Le traje todo a Muni. ¡Uy, y una cosa de más!', en: 'I brought it all to Muni. Oops, and one extra thing!' },
  gracias: { es: '¡Gracias!', en: 'Thank you!' },
  llego: { es: '¡El recado llegó!', en: 'The message made it!' }
};
const PIDE = {
  sol: { es: c => `¿Me pasas ${c}?`, en: c => `Can you pass me ${c}?` },
  muni: { es: c => `¿Me das ${c}, por favor?`, en: c => `Can I have ${c}, please?` }
};
const CUENTO = [
  { es: 'Solovino nunca había visto una estrella. Cuando ellas salen, él ya se fue.', en: 'Solovino had never seen a star. When they come out, he is already gone.' },
  { es: '«¿Cómo es una estrella?», preguntó. Xhan guardó la pregunta en un sobre.', en: '“What is a star like?” he asked. Xhan tucked the question into an envelope.' },
  { es: 'Muni la leyó bajito. Escogió la estrella más chiquita y la metió en el sobre.', en: 'Muni read it quietly. She picked the tiniest star and put it in the envelope.' },
  { es: 'Al amanecer, Solovino lo abrió. «¡Es como yo, pero chiquita!»', en: 'At dawn, Solovino opened it. “It’s like me, but tiny!”' }
];
const ADULTOS = {
  es: { otro: 'English', t: 'Para adultos', intro: 'Aquí se juega y se leen cuentos en español y en inglés, sin anuncios y sin pedir datos.',
    ap: 'Qué se aprende', apT: '<b>El recado</b> enseña seis palabras por ronda en los dos idiomas: tres objetos y tres colores. Una ronda dura de 2 a 3 minutos. Equivocarse da una pista y no quita nada.',
    pr: 'Privacidad', prT: '<p>No pedimos nombre, edad, correo ni fotos. No hay cuentas, chat, comentarios ni programas que sigan a nadie.</p><p>Guardamos cuatro cosas, solo en este aparato: las rondas jugadas, los pedacitos de cuento, el idioma y si el sonido está apagado. Puedes borrarlas aquí.</p><p>Como en cualquier página, la empresa que la aloja recibe la dirección de internet del aparato para poder mostrarla.</p>',
    borra: 'Borrar el avance', seguro: 'Toca otra vez para borrar el avance', borrado: 'Listo, avance borrado.', id: 'Idioma de los juegos', ops: ['Español e inglés', 'Solo español', 'Solo inglés'],
    fu: 'Fuera del sitio', fuT: 'Estos enlaces abren otras páginas, con sus propias reglas y anuncios.' },
  en: { otro: 'Español', t: 'For grown-ups', intro: 'Kids play and read stories here in Spanish and English, with no ads and no personal questions.',
    ap: 'What they learn', apT: '<b>The message</b> teaches six words a round in both languages: three objects and three colors. A round takes 2 to 3 minutes. A wrong tap brings a hint and takes nothing away.',
    pr: 'Privacy', prT: '<p>We don’t ask for a name, age, email or photos. There are no accounts, chat, comments or trackers.</p><p>We keep four things, only on this device: rounds played, story pages, language and whether sound is off. You can erase them here.</p><p>As with any website, the company that hosts it receives the device’s internet address in order to show the page.</p>',
    borra: 'Erase progress', seguro: 'Tap again to erase the progress', borrado: 'Done, progress erased.', id: 'Game language', ops: ['Spanish and English', 'Spanish only', 'English only'],
    fu: 'Outside this site', fuT: 'These links open other sites, with their own rules and ads.' }
};
/* Voces grabadas: "personaje|idioma|frase": "archivo.mp3". Si falta una, habla la voz del aparato. */
const VOCES = {
  "sol|es|¿Me pasas la pelota roja?": "sol-es-01.mp3",
  "sol|es|¿Me pasas la taza azul?": "sol-es-02.mp3",
  "sol|es|¿Me pasas el zapato verde?": "sol-es-03.mp3",
  "sol|es|¿Me pasas el globo amarillo?": "sol-es-04.mp3",
  "sol|es|¿Me pasas el pez azul?": "sol-es-05.mp3",
  "sol|es|¿Me pasas el libro rojo?": "sol-es-06.mp3",
  "sol|es|¡El recado llegó!": "sol-es-07.mp3",
  "sol|en|Can you pass me the red ball?": "sol-en-01.mp3",
  "sol|en|Can you pass me the blue cup?": "sol-en-02.mp3",
  "sol|en|Can you pass me the green shoe?": "sol-en-03.mp3",
  "sol|en|Can you pass me the yellow balloon?": "sol-en-04.mp3",
  "sol|en|Can you pass me the blue fish?": "sol-en-05.mp3",
  "sol|en|Can you pass me the red book?": "sol-en-06.mp3",
  "sol|en|The message made it!": "sol-en-07.mp3",
  "muni|es|¿Me das la pelota roja, por favor?": "muni-es-01.mp3",
  "muni|es|¿Me das la taza azul, por favor?": "muni-es-02.mp3",
  "muni|es|¿Me das el zapato verde, por favor?": "muni-es-03.mp3",
  "muni|es|¿Me das el globo amarillo, por favor?": "muni-es-04.mp3",
  "muni|es|¿Me das el pez azul, por favor?": "muni-es-05.mp3",
  "muni|es|¿Me das el libro rojo, por favor?": "muni-es-06.mp3",
  "muni|es|¡Gracias!": "muni-es-07.mp3",
  "muni|en|Can I have the red ball, please?": "muni-en-01.mp3",
  "muni|en|Can I have the blue cup, please?": "muni-en-02.mp3",
  "muni|en|Can I have the green shoe, please?": "muni-en-03.mp3",
  "muni|en|Can I have the yellow balloon, please?": "muni-en-04.mp3",
  "muni|en|Can I have the blue fish, please?": "muni-en-05.mp3",
  "muni|en|Can I have the red book, please?": "muni-en-06.mp3",
  "muni|en|Thank you!": "muni-en-07.mp3",
  "muni|en|The message made it!": "muni-en-08.mp3",
  "muni|en|Solovino had never seen a star. When they come out, he is already gone.": "muni-en-09.mp3",
  "muni|en|“What is a star like?” he asked. Xhan tucked the question into an envelope.": "muni-en-10.mp3",
  "muni|en|Muni read it quietly. She picked the tiniest star and put it in the envelope.": "muni-en-11.mp3",
  "muni|en|At dawn, Solovino opened it. “It’s like me, but tiny!”": "muni-en-12.mp3",
  "xhan|es|Soy Xhan. Llevo recados entre el día y la noche.": "xhan-es-01.mp3",
  "xhan|es|Toca lo que pide Solovino. Yo se lo llevo a Muni.": "xhan-es-02.mp3",
  "xhan|es|Le traje todo a Muni. ¡Uy, y una cosa de más!": "xhan-es-03.mp3",
  "xhan|es|¡Ya la tengo!": "xhan-es-04.mp3",
  "xhan|es|¡Ya lo tengo!": "xhan-es-05.mp3",
  "xhan|es|Esa es la pelota roja.": "xhan-es-06.mp3",
  "xhan|es|Esa es la taza azul.": "xhan-es-07.mp3",
  "xhan|es|Ese es el zapato verde.": "xhan-es-08.mp3",
  "xhan|es|Esa es la taza amarilla.": "xhan-es-09.mp3",
  "xhan|es|Ese es el zapato rojo.": "xhan-es-10.mp3",
  "xhan|es|Esa es la pelota azul.": "xhan-es-11.mp3",
  "xhan|es|Ese es el globo amarillo.": "xhan-es-12.mp3",
  "xhan|es|Ese es el pez azul.": "xhan-es-13.mp3",
  "xhan|es|Ese es el libro rojo.": "xhan-es-14.mp3",
  "xhan|es|Ese es el libro verde.": "xhan-es-15.mp3",
  "xhan|es|Ese es el globo rojo.": "xhan-es-16.mp3",
  "xhan|es|Ese es el pez amarillo.": "xhan-es-17.mp3",
  "xhan|es|la pelota roja": "xhan-es-18.mp3",
  "xhan|es|la taza azul": "xhan-es-19.mp3",
  "xhan|es|el zapato verde": "xhan-es-20.mp3",
  "xhan|es|el globo amarillo": "xhan-es-21.mp3",
  "xhan|es|el pez azul": "xhan-es-22.mp3",
  "xhan|es|el libro rojo": "xhan-es-23.mp3",
  "xhan|es|Solovino nunca había visto una estrella. Cuando ellas salen, él ya se fue.": "xhan-es-24.mp3",
  "xhan|es|«¿Cómo es una estrella?», preguntó. Xhan guardó la pregunta en un sobre.": "xhan-es-25.mp3",
  "xhan|es|Muni la leyó bajito. Escogió la estrella más chiquita y la metió en el sobre.": "xhan-es-26.mp3",
  "xhan|es|Al amanecer, Solovino lo abrió. «¡Es como yo, pero chiquita!»": "xhan-es-27.mp3",
  "xhan|en|I’m Xhan. I carry messages between day and night.": "xhan-en-01.mp3",
  "xhan|en|Tap what Solovino asks for. I’ll take it to Muni.": "xhan-en-02.mp3",
  "xhan|en|I brought it all to Muni. Oops, and one extra thing!": "xhan-en-03.mp3",
  "xhan|en|Got it!": "xhan-en-04.mp3",
  "xhan|en|That’s the red ball.": "xhan-en-05.mp3",
  "xhan|en|That’s the blue cup.": "xhan-en-06.mp3",
  "xhan|en|That’s the green shoe.": "xhan-en-07.mp3",
  "xhan|en|That’s the yellow cup.": "xhan-en-08.mp3",
  "xhan|en|That’s the red shoe.": "xhan-en-09.mp3",
  "xhan|en|That’s the blue ball.": "xhan-en-10.mp3",
  "xhan|en|That’s the yellow balloon.": "xhan-en-11.mp3",
  "xhan|en|That’s the blue fish.": "xhan-en-12.mp3",
  "xhan|en|That’s the red book.": "xhan-en-13.mp3",
  "xhan|en|That’s the green book.": "xhan-en-14.mp3",
  "xhan|en|That’s the red balloon.": "xhan-en-15.mp3",
  "xhan|en|That’s the yellow fish.": "xhan-en-16.mp3",
  "xhan|en|the red ball": "xhan-en-17.mp3",
  "xhan|en|the blue cup": "xhan-en-18.mp3",
  "xhan|en|the green shoe": "xhan-en-19.mp3",
  "xhan|en|the yellow balloon": "xhan-en-20.mp3",
  "xhan|en|the blue fish": "xhan-en-21.mp3",
  "xhan|en|the red book": "xhan-en-22.mp3"
};
