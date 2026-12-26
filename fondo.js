// El fondo de la portada, dibujado en dos Canvas: el templo que pasa de letras a gráficos
// completos (como RECUERDO en el juego) y las letras sueltas que flotan como brasas.
// Es liviano a propósito: el templo solo repinta los cuadraditos que cambian, y todo se
// detiene cuando la portada no se ve o la pestaña está en segundo plano.
window.Fondo = function (caja, alCambiar) {
	"use strict";
	var ANCHO = 1280, ALTO = 720, LADO = 20, COLUMNAS = ANCHO / LADO, FILAS = ALTO / LADO;
	var ETAPAS = ["letras", "pixel", "simple", "completo"], CENTRO = [0.5, 0.62], DURA = 1300, PAUSA = 900;
	var LETRAS = "REN0123456789#%&=+*<>/", COLORES = ["#ffc56e", "#ff8d5c", "#f3e9d8"], BRASAS = 64;

	var arte = caja.querySelector(".arte_templo"), aire = caja.querySelector(".arte_brasas");
	var pincel = arte.getContext("2d", { alpha: false }), soplo = aire.getContext("2d");
	var fotos = [], etapa = -1, meta = 3, orden = [], hecho = 0, empezo = 0, espera = 0;
	var moviendo = false, visible = true, cuadro = 0, antes = 0, brasas = [], sellos = [];

	// Cada cuadradito cambia según lo lejos que esté de Ren, con algo de azar para que no sea un círculo
	for (var c = 0; c < COLUMNAS * FILAS; c++) {
		var x = c % COLUMNAS, y = Math.floor(c / COLUMNAS);
		orden.push({ x: x * LADO, y: y * LADO, d: Math.hypot(x / COLUMNAS - CENTRO[0], (y / FILAS - CENTRO[1]) * 0.6) + Math.random() * 0.22 });
	}
	orden.sort(function (a, b) { return a.d - b.d; });

	// Las letras se dibujan una vez por color; después solo se copian
	COLORES.forEach(function (color) {
		LETRAS.split("").forEach(function (letra) {
			var sello = document.createElement("canvas"), p = sello.getContext("2d");
			sello.width = sello.height = 32;
			p.font = "700 24px Chakra, monospace"; p.textAlign = "center"; p.textBaseline = "middle"; p.fillStyle = color;
			p.fillText(letra, 16, 17);
			sellos.push(sello);
		});
	});

	// Cada foto se copia a su propio Canvas apenas llega: decodificarla y subirla a la placa de video
	// en medio de la animación daba un tirón.
	function pedir(n, listo) {
		if (!fotos[n]) {
			var foto = fotos[n] = { lista: false, esperan: [] };
			var imagen = new Image();
			imagen.onload = function () {
				var copiar = function () {
					foto.imagen = document.createElement("canvas");
					foto.imagen.width = ANCHO; foto.imagen.height = ALTO;
					foto.imagen.getContext("2d", { alpha: false }).drawImage(imagen, 0, 0, ANCHO, ALTO);
					if (etapa >= 0) pincel.drawImage(foto.imagen, 0, 0, 1, 1, 0, 0, 1, 1);
					foto.lista = true;
					foto.esperan.splice(0).forEach(function (f) { f(); });
				};
				imagen.decode().then(copiar, copiar);
			};
			imagen.src = "img/" + ETAPAS[n] + ".jpg";
		}
		if (fotos[n].lista) listo(); else fotos[n].esperan.push(listo);
	}
	function poner(n) {  // De una vez, sin transición
		pedir(n, function () {
			if (meta !== n) return;
			pincel.drawImage(fotos[n].imagen, 0, 0, ANCHO, ALTO);
			etapa = n; hecho = 0; arte.hidden = false;
			alCambiar(n);
		});
	}
	function brasa(desde) {
		var b = { sello: sellos[Math.floor(Math.random() * sellos.length)], vida: 0, dura: 3500 + Math.random() * 5000,
			vx: 6 + Math.random() * 16, vy: -14 - Math.random() * 30, vaiven: Math.random() * 6, lado: 9 + Math.random() * 15 };
		if (desde) {  // Sale del cuadradito que acaba de cambiar (el templo se recorta como "cover")
			var escala = Math.max(aire.width / ANCHO, aire.height / ALTO);
			b.x = (desde.x - ANCHO / 2) * escala + aire.width / 2; b.y = (desde.y - ALTO / 2) * escala + aire.height / 2;
		} else {
			b.x = Math.random() * aire.width; b.y = aire.height * (0.35 + Math.random() * 0.7);
		}
		return b;
	}
	function transformar(ahora) {
		if (etapa === meta || etapa < 0) return;
		if (ahora < espera) return;
		var va = etapa < meta ? etapa + 1 : meta;  // Para adelante recuerda de a poco; para atrás, de una
		if (!fotos[va] || !fotos[va].lista) return pedir(va, function () {});
		if (!hecho) { empezo = ahora; alCambiar(va); }
		var hasta = Math.min(Math.ceil((ahora - empezo) / DURA * orden.length) + 1, orden.length);
		for (; hecho < hasta; hecho++) {
			var o = orden[hecho];
			pincel.drawImage(fotos[va].imagen, o.x, o.y, LADO, LADO, o.x, o.y, LADO, LADO);
			if (Math.random() < 0.025 && brasas.length < BRASAS * 1.6) brasas.push(brasa(o));
		}
		if (hecho >= orden.length) { etapa = va; hecho = 0; espera = ahora + PAUSA; }
	}
	function volar(paso) {
		soplo.clearRect(0, 0, aire.width, aire.height);
		for (var i = brasas.length - 1; i >= 0; i--) {
			var b = brasas[i], s = paso / 1000;
			b.vida += paso;
			if (b.vida > b.dura) {
				if (brasas.length > BRASAS) { brasas.splice(i, 1); continue; }
				b = brasas[i] = brasa();
			}
			b.x += (b.vx + Math.sin(b.vida / 700 + b.vaiven) * 14) * s; b.y += b.vy * s;
			soplo.globalAlpha = Math.sin(Math.PI * Math.min(b.vida / b.dura, 1)) * 0.75;
			soplo.drawImage(b.sello, b.x, b.y, b.lado, b.lado);
		}
	}
	function girar(ahora) {
		var paso = Math.min(ahora - antes, 60);
		antes = ahora;
		transformar(ahora);
		volar(paso);
		cuadro = requestAnimationFrame(girar);
	}
	function revisar() {
		var toca = moviendo && visible && !document.hidden;
		if (toca && !cuadro) { antes = performance.now(); cuadro = requestAnimationFrame(girar); }
		if (!toca && cuadro) { cancelAnimationFrame(cuadro); cuadro = 0; }
	}
	function medir() { aire.width = caja.clientWidth; aire.height = caja.clientHeight; }

	medir();
	addEventListener("resize", medir);
	document.addEventListener("visibilitychange", revisar);
	new IntersectionObserver(function (e) { visible = e[0].isIntersecting; revisar(); }).observe(caja);

	return {
		mover: function (si, desdeCero) {
			moviendo = si;
			aire.hidden = !si;
			if (si && !brasas.length) for (var i = 0; i < BRASAS; i++) { var b = brasa(); b.vida = Math.random() * b.dura; brasas.push(b); }
			if (desdeCero) {  // Empieza en letras y recuerda solo
				meta = 0; poner(0);
				pedir(0, function () {  // Las otras tres, después de mostrar la primera; cuando están todas, arranca
					var faltan = 3;
					[1, 2, 3].forEach(function (n) {
						pedir(n, function () { if (--faltan === 0 && meta === 0) { meta = 3; espera = performance.now() + 900; } });
					});
				});
			} else if (!si) poner(meta);
			revisar();
		},
		ir: function (n) {
			meta = n; espera = 0;
			if (!moviendo) return poner(n);
			hecho = 0;
			pedir(n, function () {});
		}
	};
};
