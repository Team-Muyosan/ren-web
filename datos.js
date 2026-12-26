// Lo que dicen y hacen los ocho, y los trajes del vestidor. Los textos son los del juego
// (datos/amigos, datos/habilidades y CatalogoTrajes). Nada de cómo termina cada duelo.
window.AMIGOS = {
	kaede: { nombre: "KAEDE", quien: "Amiga de la infancia de Ren y la más rápida. Se reía hasta del miedo.",
		luz: ["¿Una última carrera, entonces? Mírame bien los pies y trata de seguirme.", "CORTE DE VIENTO", "Un corte que avanza varios metros y atraviesa a los enemigos."],
		sombra: ["Esa mirada... Tú no eres el Ren que yo esperaba. Si lo quieres, ven a quitármelo.", "VIENTO ROTO", "Pega mucho más, pero se alimenta de la vida de Ren."] },
	goro: { nombre: "GORO", quien: "El más grande y el que menos hablaba. Cocinaba para todos.",
		luz: ["Bien. Entonces planta los pies. Cuando el suelo tiemble, no estés en él.", "TEMBLOR SERENO", "La onda interrumpe y aparta a todos los que rodean a Ren."],
		sombra: ["No quiero pelear contigo. Pero este portón no lo cruza nadie con esos ojos.", "MONTAÑA ROTA", "La fuerza de Goro sin su paciencia. Llega más lejos y cobra vida."] },
	ayame: { nombre: "AYAME", quien: "La vigía. Dormía menos que todos y les ponía nombre a las estrellas.",
		luz: ["Perseguirme no sirve. Espera mi tajo, míralo venir... y devuélvemelo.", "MEDIA LUNA", "Un tajo que vuela, atraviesa a todos y vuelve a la mano."],
		sombra: ["Te vi venir desde lejos. Pensé: que no sea él. Que no sea él.", "LUNA ROTA", "Tres tajos en abanico. Lo que no vuelve se cobra en vida."] },
	shino: { nombre: "SHINO", quien: "La rastreadora. Nadie la oía llegar.",
		luz: ["No me busques con los ojos. Cuando desaparezca, date vuelta.", "HOJA EN LA NIEBLA", "Ren desaparece y vuelve a la espalda del enemigo, ya cortando."],
		sombra: ["Traes la mano en la empuñadura. Está bien. Entonces corre, como corrieron ellos.", "COLMILLO DE NIEBLA", "Más lejos y más hondo, a cambio de vida."] },
	hana: { nombre: "HANA", quien: "La que curaba. Plantó flores en pleno invierno.",
		luz: ["Si me das tiempo, me curo. Así que no me lo des.", "JARDÍN DE HANA", "Un círculo de pétalos que cura a Ren mientras se quede adentro."],
		sombra: ["¿Sabes cuántas veces te cosí? Cuarenta y una. No me hagas arrepentirme de ninguna.", "JARDÍN MARCHITO", "Las mismas flores, sin nadie a quien curar."] },
	naoki: { nombre: "NAOKI", quien: "El que esperaba. Nunca daba el primer golpe.",
		luz: ["Si me pegas cuando espero, te pegas a ti. Aprende cuándo no hacer nada.", "ESPEJO DE AGUA", "Quieto como un lago, Ren devuelve el golpe que recibe."],
		sombra: ["Viniste a romper el espejo. Mira bien antes: el que está ahí eres tú.", "RESACA", "La quietud de Naoki, llena de rencor. Devuelve el doble."] },
	jun: { nombre: "JUN", quien: "El más joven. Apostaba por todo.",
		luz: ["Van tres seguidas, ¿eh? ¡Tres! Cuéntalas en voz alta y no te comes ninguna.", "MIL GOLONDRINAS", "Ocho cortes en un suspiro. Jun los contaba en voz alta, y siempre hacía trampa."],
		sombra: ["Ah. Vienes a... ah. Pensé que por una vez alguien venía a saludar.", "BANDADA NEGRA", "Once cortes, sin contar ninguno."] },
	ichiro: { nombre: "ICHIRO", quien: "El que mandaba. Su última orden fue que Ren viviera.",
		luz: ["Todo lo que ellos te enseñaron, junto. Muéstrame que valió la pena.", "VOZ DE MANDO", "Un grito que aturde a todos y le da fuerza a Ren."],
		sombra: ["Así que así termina mi compañía. No bajes la guardia, soldado. Yo no la voy a bajar.", "ÚLTIMA ORDEN", "La orden que Ichiro no quiso dar."] }
};
window.TRAJES = {
	laca: { luz: ["LACA ROJA", "Diecisiete manos de pintura. La última, ayer."], sombra: ["LACA NEGRA", "Debajo sigue el rojo."] },
	tengu: { luz: ["TENGU DE LA MONTAÑA", "Enseña a pelear a quien se pierde a propósito."], sombra: ["TENGU CAÍDO", "Bajó de la montaña a buscar con quién."] },
	neon: { luz: ["CALLE DE NEÓN", "Kuroame a las tres de la mañana."], sombra: ["CORTE DE LUZ", "Kuroame a las tres y un minuto."] },
	komuso: { luz: ["LA CESTA Y LA FLAUTA", "Si no te ven la cara, escuchan mejor."], sombra: ["LA FLAUTA MUDA", "Se tapó la cara para no ver a quién."] },
	astronomo: { luz: ["EL QUE MIDE EL CIELO", "Sabe el nombre de todas. Ninguna le contestó."], sombra: ["EL QUE APAGA ESTRELLAS", "Una por una, para poder dormir."] },
	buzo: { luz: ["BUZO DEL LAGO", "Respira adentro. Afuera también, si le dejas tiempo."], sombra: ["AHOGADO", "Se sacó el aire para bajar más rápido."] },
	farolera: { luz: ["FAROLERA", "Prendía cuarenta luces antes de cenar."], sombra: ["CUARENTA LUCES MENOS", "Las apagó de a una, contando."] },
	soldado_juguete: { luz: ["SOLDADO DE MADERA", "Alguien le pintó la sonrisa del lado de adentro."], sombra: ["JUGUETE ROTO", "Le dieron tanta cuerda que ya no para."] }
};
// Galería: fotos de img/galeria/ (1280 x 720). Las "grande" ocupan cuatro lugares.
window.GALERIA = [
	{ foto: "aldea", pie: "El camino a la aldea" },
	{ foto: "patio", pie: "Un duelo en el patio del santuario" },
	{ foto: "puerta", pie: "La entrada al santuario del lago" },
	{ foto: "bosque", pie: "El bosque de bambú" },
	{ foto: "campo", pie: "El campo donde quedó la guerra" },
	{ foto: "nieve", pie: "Frente a Yuki, en El invierno enterrado" },
	{ foto: "kuroame", pie: "Kuroame, la ciudad natal de Ren", grande: true },
	{ foto: "shira", pie: "Ren y Shira, su dron" },
	{ foto: "noche", pie: "El santuario, de noche" }
];

// Novedades: la más nueva, arriba. Sin contar el final ni nada que se descubra jugando.
window.NOVEDADES = [
	{ fecha: "2026-12-26", dia: "26 de diciembre", titulo: "Pantalla dividida y un templo nuevo", cambios: [
		"1 contra 1 en la misma pantalla: Ren contra uno de sus amigos, con teclado o mandos.",
		"El santuario del lago ahora es un templo amurallado, con pagoda, campana y tambor que se pueden tocar.",
		"El propulsor impulsa y deja planear.",
		"Primer tráiler, filmado dentro del juego.",
		"Una demo en camino: el Sendero, el Bosque y la última noche de Kaede.",
		"Algunos secretos. No los vamos a contar.",
		"Hasta seis partidas con nombre, y un aviso de cuándo fue el último guardado antes de salir."] },
	{ fecha: "2026-12-25", dia: "25 de diciembre", titulo: "El mundo es un recuerdo", cambios: [
		"Los gráficos mejoran con cada amigo: de letras a píxeles, y de ahí a todo el detalle.",
		"Setenta trajes para cada camino, que se combinan por partes.",
		"Veinte samuráis enemigos, cada uno con sus ataques y su truco.",
		"Salto de pared y casas en ruinas para trepar.",
		"El juego entero se puede jugar con mando."] },
	{ fecha: "2026-12-24", dia: "24 de diciembre", titulo: "Bajan los reinos", cambios: [
		"Dieciocho reinos con jefe, regla de pelea y forma de llegar propios.",
		"Kuroame, la ciudad natal de Ren, y Hondura, un pueblo con su mina bajo la aldea.",
		"Cinco posturas de combate, que se dominan con la práctica.",
		"Forja: la katana se arma por partes."] },
	{ fecha: "2026-12-23", dia: "23 de diciembre", titulo: "Los ocho, de vuelta", cambios: [
		"Los ocho amigos tienen su estatua, su duelo y sus dos técnicas.",
		"Shira, el dron, acompaña a Ren y revisa los alrededores.",
		"El modo Calidad anda a 30 FPS en gráficos integrados."] }
];
