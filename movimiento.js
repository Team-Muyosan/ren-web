// Lo que se mueve al bajar por la página: cada parte entra cuando se la ve, los títulos aparecen
// desde letras sueltas (como el mundo de Ren) y los enlaces del menú llevan deslizando.
// Sin JavaScript, o con las animaciones pausadas, todo está a la vista desde el principio.
window.Movimiento = function () {
	"use strict";
	var LETRAS = "0123456789+=<>/", raiz = document.documentElement;
	// Qué entra, cómo (las formas están en styles.css) y cuántos milisegundos después del anterior
	var ENTRAN = [
		[".inicio h1, .inicio .gancho, .inicio .botones, .mando", "sube", 130], ["h2", "titulo", 0],
		[".historia p", "sube", 120], [".historia img", "derecha", 0], [".mecanica", "sube", 110],
		[".nombres button", "izquierda", 55], [".ocho .retrato", "crece", 0], [".voz > *", "sube", 110],
		[".reinos .dos p", "sube", 110], [".mosaico li", "crece", 90], [".vestidor .retrato", "izquierda", 0],
		[".ropa > :not(h2)", "sube", 90], [".galeria p", "sube", 0], [".fotos > *", "crece", 80],
		["#avances > li", "sube", 0], ["#ediciones p", "sube", 80], [".edicion.gold", "izquierda", 0],
		[".edicion.platinum", "derecha", 0], [".canje > :not(h2)", "sube", 120], ["dl > div", "derecha", 60]
	];
	var activo = false, ojo = null;

	function partir(titulo) {  // Cada letra guarda otra encima, que se borra cuando aparece la verdadera
		var texto = titulo.textContent;
		titulo.setAttribute("aria-label", texto);
		titulo.replaceChildren();
		var n = 0;
		texto.split(" ").forEach(function (palabra, i) {
			if (i) titulo.append(" ");
			var p = document.createElement("span");
			p.className = "palabra"; p.setAttribute("aria-hidden", "true");
			Array.from(palabra).forEach(function (letra) {
				var l = document.createElement("span"), real = document.createElement("i");
				real.textContent = letra;
				l.className = "letra"; l.dataset.otra = LETRAS[Math.floor(Math.random() * LETRAS.length)];
				l.style.setProperty("--n", n++);
				l.append(real); p.append(l);
			});
			titulo.append(p);
		});
	}
	function entrar(e, tarda) {
		if (!e.classList.contains("espera")) return;
		e.style.setProperty("--tarda", tarda + "ms");
		e.classList.remove("espera");
		e.classList.add("entra");
		// Al terminar se limpia, así no le queda nada encima a lo que ya tiene sus propios efectos
		setTimeout(function () { e.classList.remove("entra"); }, tarda + 1700);
	}
	function preparar() {
		var pasos = new Map();
		ojo = new IntersectionObserver(function (vistas) {
			var cuenta = new Map();  // Los que entran juntos lo hacen de a uno
			vistas.forEach(function (v) {
				if (!v.isIntersecting && v.boundingClientRect.top > 0) return;
				ojo.unobserve(v.target);
				var regla = pasos.get(v.target), n = cuenta.get(regla) || 0;
				cuenta.set(regla, n + 1);
				entrar(v.target, v.isIntersecting ? n * regla[2] : 0);
			});
		}, { rootMargin: "0px 0px -9% 0px" });
		ENTRAN.forEach(function (regla) {
			document.querySelectorAll(regla[0]).forEach(function (e) {
				var arriba = e.getBoundingClientRect().top;
				// Lo que ya se está mirando no se esconde, salvo la portada recién abierta
				if (arriba < innerHeight && !(scrollY < 10 && e.closest(".inicio"))) return;
				if (regla[1] === "titulo" && !e.querySelector(".letra")) partir(e);
				e.dataset.entra = regla[1];
				e.classList.add("espera");
				pasos.set(e, regla);
				ojo.observe(e);
			});
		});
	}
	function soltar() {
		if (ojo) ojo.disconnect();
		document.querySelectorAll(".espera, .entra").forEach(function (e) { e.classList.remove("espera", "entra"); });
	}
	// Los últimos renglones no llegan a subir lo suficiente: con el pie a la vista entra todo
	new IntersectionObserver(function (v) {
		if (v[0].isIntersecting) document.querySelectorAll(".espera").forEach(function (e, n) { entrar(e, n * 40); });
	}).observe(document.querySelector(".pie"));

	// ---- Deslizar ----
	// A mano y no con scroll-behavior: con las animaciones de Windows apagadas el navegador lo ignora.
	var cuadro = 0, meta = 0, lugar = 0, puesto = 0, antes = 0;
	function tope(y) { return Math.max(0, Math.min(y, raiz.scrollHeight - innerHeight)); }
	function poner(y) { scrollTo({ top: y, behavior: "instant" }); puesto = scrollY; }
	function parar() { cancelAnimationFrame(cuadro); cuadro = 0; }
	function llevar(seccion) {
		parar();
		var desde = scrollY, empezo = performance.now(), margen = parseFloat(getComputedStyle(raiz).scrollPaddingTop) || 0;
		function hasta() { return tope(seccion.getBoundingClientRect().top + scrollY - margen); }
		var dura = Math.min(750 + Math.abs(hasta() - desde) * 0.2, 1900);
		cuadro = requestAnimationFrame(function paso(ahora) {
			var t = Math.min(Math.max(ahora - empezo, 0) / dura, 1), s = (1 - Math.cos(Math.PI * t)) / 2;
			poner(desde + (hasta() - desde) * s);
			cuadro = t < 1 ? requestAnimationFrame(paso) : 0;
		});
	}
	document.addEventListener("click", function (e) {
		var a = e.target.closest("a[href^='#']"), seccion = a && document.getElementById(a.hash.slice(1));
		if (!activo || !seccion || e.ctrlKey || e.metaKey || e.shiftKey) return;
		e.preventDefault();
		history.pushState(null, "", a.hash);
		seccion.tabIndex = -1;
		seccion.focus({ preventScroll: true });  // El teclado sigue desde donde se llegó
		llevar(seccion);
	});
	// La rueda la suaviza el navegador, salvo que el sistema tenga las animaciones apagadas:
	// ahí, si se las pidió en esta página, se hace acá.
	var apagadas = matchMedia("(prefers-reduced-motion: reduce)");
	addEventListener("wheel", function (e) {
		if (!activo) return;
		var fina = e.deltaMode === 0 && Math.abs(e.deltaY) < 50;  // Un panel táctil ya manda pasos chiquitos
		if (!apagadas.matches || fina || e.ctrlKey || e.shiftKey || document.querySelector("dialog[open]")) return parar();
		e.preventDefault();
		if (!cuadro || Math.abs(scrollY - puesto) > 2) { parar(); lugar = meta = scrollY; }
		meta = tope(meta + e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? innerHeight : 1));
		parar();
		antes = performance.now();
		cuadro = requestAnimationFrame(function paso(ahora) {
			var falta = meta - lugar;
			lugar += falta * (1 - Math.exp(-Math.max(ahora - antes, 1) / 95));
			antes = ahora;
			if (Math.abs(falta) < 0.6) { poner(meta); cuadro = 0; return; }
			poner(lugar);
			cuadro = requestAnimationFrame(paso);
		});
	}, { passive: false });
	["touchstart", "keydown", "mousedown"].forEach(function (que) { addEventListener(que, parar, { passive: true }); });

	return { fijar: function (si) {
		if (si === activo) return;
		activo = si;
		if (si) preparar(); else { soltar(); parar(); }
	} };
};
