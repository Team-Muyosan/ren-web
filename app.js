// La portada: animaciones, muestrarios, galería, novedades y los enlaces que ya existan en config.js.
(function () {
	"use strict";
	var raiz = document.documentElement;
	function uno(que, donde) { return (donde || document).querySelector(que); }
	function todos(que, donde) { return Array.from((donde || document).querySelectorAll(que)); }
	function crear(tipo, clase, texto) {
		var n = document.createElement(tipo);
		if (clase) n.className = clase;
		if (texto) n.textContent = texto;
		return n;
	}

	// ---- Portada ----
	var DICE = [["Así empieza.", "Ren casi no recuerda. El mundo son letras."], ["Dos amigos.", "Vuelven los colores."],
		["Cuatro amigos.", "Las cosas recuperan su forma."], ["Seis amigos.", "Ahora lo recuerda todo."]];
	var pasos = todos("#pasos button"), dice = uno("#dice"), llave = uno("#mover");
	var fondo = Fondo(uno("#inicio"), function (n) {
		pasos.forEach(function (b, i) { b.setAttribute("aria-pressed", i === n); });
		dice.replaceChildren(crear("b", "", DICE[n][0]), " " + DICE[n][1]);
	});
	pasos.forEach(function (b, n) { b.addEventListener("click", function () { fondo.ir(n); }); });

	// Quien pidió menos movimiento en su sistema empieza sin animaciones, y las puede prender acá.
	function guardado(valor) {
		try { return valor ? localStorage.setItem("mover", valor) : localStorage.getItem("mover"); } catch (e) { return null; }
	}
	var movimiento = Movimiento();
	function fijarMover(si, desdeCero) {
		raiz.dataset.mover = si ? "si" : "no";
		llave.textContent = si ? "Pausar animaciones" : "Activar animaciones";
		fondo.mover(si, desdeCero);
		movimiento.fijar(si);
	}
	llave.addEventListener("click", function () {
		var si = raiz.dataset.mover !== "si";
		guardado(si ? "si" : "no");
		fijarMover(si, si);
	});

	// ---- Menú: marca la sección que se está mirando y se cierra al elegir ----
	var menu = uno("#menu"), enlaces = todos("a[href^='#']", menu);
	enlaces.forEach(function (a) {
		a.addEventListener("click", function () { if (menu.matches(":popover-open")) menu.hidePopover(); });
	});
	var mirando = new IntersectionObserver(function (vistas) {
		vistas.forEach(function (v) {
			enlaces.forEach(function (a) {
				if (a.hash !== "#" + v.target.id) return;
				if (v.isIntersecting) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
			});
		});
	}, { rootMargin: "-45% 0px -50% 0px" });
	enlaces.forEach(function (a) { var s = uno(a.hash); if (s) mirando.observe(s); });

	// ---- Tarjetas de gameplay: con el mouse alcanza con pasar; con el dedo o el teclado, se tocan ----
	todos(".mecanica button").forEach(function (b) {
		b.addEventListener("click", function () { b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true"); });
	});

	// ---- Los ocho y el vestidor: una lista, dos caminos y una foto por combinación ----
	function muestrario(seccion, carpeta, foto, contar) {
		var ids = todos("[data-id]", seccion), lados = todos(".camino [data-lado]", seccion), vez = 0;
		var id = ids[0].dataset.id, lado = "luz";
		function cambiar() {
			var mia = ++vez, nueva = new Image(), cual = "img/" + carpeta + "/" + id + "_" + lado + ".jpg";
			seccion.dataset.lado = lado;
			ids.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.id === id); });
			lados.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.lado === lado); });
			var nombre = contar(id, lado);
			// La vieja se queda hasta que la nueva esté lista; si se eligió otra mientras tanto, esta no entra.
			nueva.onload = nueva.onerror = function () { if (mia === vez) { foto.src = cual; foto.alt = nombre; } };
			nueva.src = cual;
		}
		ids.forEach(function (b) { b.addEventListener("click", function () { id = b.dataset.id; cambiar(); }); });
		lados.forEach(function (b) { b.addEventListener("click", function () { lado = b.dataset.lado; cambiar(); }); });
	}
	function decirEn(id, texto) { uno("#" + id).textContent = texto; }
	muestrario(uno("#amigos"), "amigos", uno("#a_foto"), function (id, lado) {
		var a = AMIGOS[id];
		decirEn("a_regla", lado === "luz" ? "Un combate de entrenamiento, como los de antes." : "Un duelo a muerte. Su fuerza se queda en tu espada, y tú cambias con ella.");
		decirEn("a_frase", a[lado][0]);
		decirEn("a_quien", a.quien);
		decirEn("a_tecnica", a[lado][1]);
		decirEn("a_dice", a[lado][2]);
		return a.nombre;
	});
	muestrario(uno("#trajes"), "trajes", uno("#t_foto"), function (id, lado) {
		decirEn("t_nombre", TRAJES[id][lado][0]);
		decirEn("t_dice", TRAJES[id][lado][1]);
		return TRAJES[id][lado][0];
	});

	// ---- Galería (datos.js) y tráiler (config.js) ----
	var trailer = uno("#trailer");
	GALERIA.forEach(function (g) {
		var a = crear("a", g.grande ? "grande" : ""), foto = crear("img");
		a.href = "img/galeria/" + g.foto + ".jpg";
		a.dataset.pie = g.pie;
		foto.src = a.href; foto.alt = g.pie; foto.loading = "lazy"; foto.decoding = "async"; foto.width = 1280; foto.height = 720;
		a.append(foto);
		uno("#fotos").append(a);
	});
	if (REN.trailer) {
		var ver = crear("a", "boton", "Ver el tráiler");
		ver.dataset.trailer = "";
		uno("span", trailer).replaceWith(ver);
		todos("[data-trailer]").forEach(function (ver) {
			ver.href = REN.trailer; ver.hidden = false;
			if (/^https?:/.test(REN.trailer)) { ver.target = "_blank"; ver.rel = "noopener"; }
			else ver.addEventListener("click", function (e) { e.preventDefault(); abrir([{ video: REN.trailer, pie: "Tráiler" }], 0); });
		});
	}

	// ---- Un secreto: tocar el título ocho veces, una por amigo ----
	var toques = 0, titulo = uno("#inicio h1"), gancho = uno("#inicio .gancho");
	titulo.addEventListener("click", function () {
		if (++toques % 8) return;
		fondo.ir(toques % 16 ? 0 : 3);
		gancho.textContent = toques % 16 ? "Kaede, Goro, Ayame, Shino, Hana, Naoki, Jun, Ichiro. Los nombraste a los ocho." : "Ahora prueba a quedarte quieto junto a uno de ellos.";
	});

	// ---- Visor: amplía cualquier foto con enlace (la galería y los reinos) ----
	var visor = uno("#visor"), v_foto = uno("#v_foto"), v_video = uno("#v_video"), serie = [], cual = 0;
	function mostrar(n) {
		cual = (n + serie.length) % serie.length;
		var s = serie[cual];
		v_foto.hidden = !!s.video; v_video.hidden = !s.video;
		if (s.video) { v_video.src = s.video; v_video.play().catch(function () {}); }
		else { v_foto.src = s.foto; v_foto.alt = s.pie; }
		decirEn("v_pie", s.pie);
		decirEn("v_cuenta", serie.length > 1 ? cual + 1 + " de " + serie.length : "");
		todos("[data-paso]", visor).forEach(function (b) { b.hidden = serie.length < 2; });
	}
	function abrir(lista, n) { serie = lista; mostrar(n); visor.showModal(); }
	todos("#fotos, #mosaico").forEach(function (grupo) {
		grupo.addEventListener("click", function (e) {
			var a = e.target.closest("a[data-pie]");
			if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
			e.preventDefault();
			var lista = todos("a[data-pie]", grupo);
			abrir(lista.map(function (q) { return { foto: q.href, pie: q.dataset.pie }; }), lista.indexOf(a));
		});
	});
	todos("[data-paso]", visor).forEach(function (b) { b.addEventListener("click", function () { mostrar(cual + Number(b.dataset.paso)); }); });
	visor.addEventListener("keydown", function (e) {
		if (serie.length > 1 && (e.key === "ArrowRight" || e.key === "ArrowLeft")) mostrar(cual + (e.key === "ArrowRight" ? 1 : -1));
	});
	visor.addEventListener("click", function (e) { if (e.target === visor || e.target.closest("[data-cerrar]")) visor.close(); });
	visor.addEventListener("close", function () { v_video.pause(); v_video.removeAttribute("src"); v_foto.removeAttribute("src"); });

	// ---- Novedades (datos.js) ----
	NOVEDADES.forEach(function (n) {
		var item = crear("li"), fecha = crear("time", "", n.dia), cuerpo = crear("div"), lista = crear("ul");
		fecha.dateTime = n.fecha;
		n.cambios.forEach(function (c) { lista.append(crear("li", "", c)); });
		cuerpo.append(crear("h3", "", n.titulo), lista);
		item.append(fecha, cuerpo);
		uno("#avances").append(item);
	});

	// ---- Lo que ya exista en config.js ----
	todos("[data-tienda]").forEach(function (a) { if (REN.tienda) { a.href = REN.tienda; a.hidden = false; } });
	todos("[data-pronto]").forEach(function (n) { n.hidden = !!REN.tienda; });
	todos("[data-compra]").forEach(function (a) {
		var va = REN.compra[a.dataset.compra];
		if (va) { a.href = va; a.hidden = false; a.nextElementSibling.hidden = true; }
	});
	Object.keys(REN.redes).forEach(function (red) {
		if (!REN.redes[red]) return;
		var a = crear("a", "", red);
		a.href = REN.redes[red]; a.target = "_blank"; a.rel = "noopener";
		uno("#redes").append(a);
	});
	if (REN.contacto) {
		var mail = crear("a", "", "Prensa y contacto");
		mail.href = "mailto:" + REN.contacto;
		uno("#redes").append(mail);
	}

	// Al final: la galería y las novedades ya existen, y también entran animadas
	uno("#mando").hidden = false;
	var quiere = guardado() ? guardado() === "si" : !matchMedia("(prefers-reduced-motion: reduce)").matches;
	fijarMover(quiere, quiere);
})();
