// La cuenta en la web: las mismas llamadas que hace el juego (scripts/cuenta/cuenta_jugador.gd).
// Acá no hay ningún código de canje ni forma de verlos: se le pregunta al servidor, y solo con sesión.
// La sesión vive en esta pestaña (sessionStorage): al cerrarla no queda abierta para otra persona.
(function () {
	"use strict";
	var LARGO = 12, REENVIO = 60, ESPERA = 12000, LLAVE = "ren_sesion";
	var CONOCIDAS = {
		gold: "Diez trajes, y piezas para la katana, el propulsor y Shira.",
		platinum: "Todo lo de GOLD y veinte trajes más, con sus propias piezas."
	};
	var $ = function (id) { return document.getElementById(id); };
	var sesion = null, correo = "", enviado = 0, ocupada = false, renovando = null;
	try { sesion = JSON.parse(sessionStorage.getItem(LLAVE)); } catch (e) { sesion = null; }

	function guardar(nueva) {
		sesion = nueva;
		if (nueva) sessionStorage.setItem(LLAVE, JSON.stringify(nueva)); else sessionStorage.removeItem(LLAVE);
	}
	function avisar(donde, texto, clase) { donde.textContent = texto || ""; donde.className = "aviso " + (clase || ""); }

	// Devuelve {estado, datos}; estado 0 = no hubo respuesta.
	async function pedir(ruta, cuerpo, pase) {
		var cabeceras = { "Content-Type": "application/json", apikey: REN.clave };
		if (pase) cabeceras.Authorization = "Bearer " + pase;
		var corte = new AbortController(), reloj = setTimeout(function () { corte.abort(); }, ESPERA);
		try {
			var r = await fetch(REN.url + ruta, { method: "POST", headers: cabeceras, body: JSON.stringify(cuerpo), signal: corte.signal, credentials: "omit" });
			var texto = await r.text(), datos = null;
			try { datos = texto ? JSON.parse(texto) : null; } catch (e) { datos = null; }
			return { estado: r.status, datos: datos };
		} catch (e) {
			return { estado: 0, datos: null };
		} finally { clearTimeout(reloj); }
	}
	function problema(r) {
		if (r.estado >= 200 && r.estado < 300) return "";
		if (r.estado === 0) return "No hay conexión con el servidor. Prueba otra vez en un momento.";
		return "El servidor no pudo contestar (" + r.estado + "). Prueba más tarde.";
	}
	function abrir(datos, quien) {
		if (!datos || !datos.access_token || !datos.refresh_token) return false;
		guardar({ pase: datos.access_token, renovador: datos.refresh_token, vence: Date.now() + (datos.expires_in || 3600) * 1000, correo: quien });
		return true;
	}
	// Cada renovador sirve una vez: si dos pedidos lo necesitan, esperan al mismo.
	function renovar() {
		if (!renovando) renovando = (async function () {
			var r = await pedir("/auth/v1/token?grant_type=refresh_token", { refresh_token: sesion.renovador });
			if (r.estado === 200 && sesion && abrir(r.datos, sesion.correo)) return 200;
			if ([400, 401, 403].includes(r.estado)) guardar(null);
			return r.estado === 200 ? 500 : r.estado;
		})().finally(function () { renovando = null; });
		return renovando;
	}
	async function conSesion(ruta, cuerpo) {
		if (!sesion) return { estado: 401, datos: null };
		if (Date.now() > sesion.vence - 60000) {
			var como = await renovar();
			if (como !== 200) return { estado: como, datos: null };
		}
		var r = await pedir(ruta, cuerpo, sesion.pase);
		if (r.estado === 401 && await renovar() === 200) r = await pedir(ruta, cuerpo, sesion.pase);
		return r;
	}

	// De a una cosa por vez, con los botones apagados mientras tanto.
	async function hacer(que) {
		if (ocupada) return;
		ocupada = true;
		document.querySelectorAll("button").forEach(function (b) { b.disabled = true; });
		try { await que(); } finally {
			ocupada = false;
			document.querySelectorAll("button").forEach(function (b) { b.disabled = false; });
		}
	}
	function mostrar(cual) {
		$("p_correo").hidden = cual !== "correo";
		$("p_entrar").hidden = cual !== "entrar";
		$("adentro").hidden = cual !== "adentro";
		if (cual === "adentro") $("soy").textContent = sesion.correo;
	}
	function vencio() {
		if (sesion) return false;
		mostrar("correo");
		avisar($("aviso"), "La sesión venció. Vuelve a entrar con tu correo.", "mal");
		return true;
	}

	async function mandar() {
		var falta = Math.ceil(REENVIO - (Date.now() - enviado) / 1000);
		if (enviado && falta > 0) return avisar($("aviso"), "Podrás pedir otro en " + falta + " segundos.");
		avisar($("aviso"), "Enviando...");
		var r = await pedir("/auth/v1/otp", { email: correo, create_user: true });
		if (r.estado === 429) return avisar($("aviso"), "Ya se pidieron varios códigos. Espera un momento y prueba otra vez.", "mal");
		if (r.estado === 400 || r.estado === 422) return avisar($("aviso"), "Ese correo no parece válido.", "mal");
		var mal = problema(r);
		if (mal) return avisar($("aviso"), mal, "mal");
		enviado = Date.now();
		$("a_quien").textContent = correo;
		mostrar("entrar");
		avisar($("aviso"), "Código enviado.", "bien");
		$("pin").value = "";
		$("pin").focus();
	}

	async function ediciones() {
		var lista = $("ediciones");
		var r = await conSesion("/rest/v1/rpc/mis_ediciones", {});
		if (vencio()) return;
		var mal = problema(r), renglones = [];
		var ids = Array.isArray(r.datos) ? r.datos : [];
		if (mal) renglones.push(renglon("", mal));
		else if (!ids.length) renglones.push(renglon("", "Todavía no tienes ninguna. Canjea un código y aparece aquí."));
		ids.forEach(function (id) { renglones.push(renglon(String(id).toUpperCase(), CONOCIDAS[id] || "No figura en ninguna lista. Alguien te la dio en la mano.")); });
		lista.replaceChildren.apply(lista, renglones);
	}
	function renglon(nombre, texto) {
		var li = document.createElement("li");
		if (nombre) { var b = document.createElement("b"); b.textContent = nombre; li.append(b); }
		li.append(texto);
		return li;
	}

	function limpiar(texto) { return texto.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, LARGO); }
	function conGuiones(texto) { return (limpiar(texto).match(/.{1,4}/g) || []).join("-"); }

	$("p_correo").addEventListener("submit", function (e) {
		e.preventDefault();
		var nuevo = $("correo").value.trim().toLowerCase();
		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nuevo)) return avisar($("aviso"), "Revisa el correo: le falta algo.", "mal");
		if (nuevo !== correo) enviado = 0;
		correo = nuevo;
		hacer(mandar);
	});
	$("otro").addEventListener("click", function () { hacer(mandar); });
	$("cambiar").addEventListener("click", function () { avisar($("aviso")); mostrar("correo"); $("correo").focus(); });

	$("p_entrar").addEventListener("submit", function (e) {
		e.preventDefault();
		var pin = $("pin").value.replace(/\s/g, "");
		if (!/^\d{6,10}$/.test(pin)) return avisar($("aviso"), "El código son los números que llegaron al correo.", "mal");
		hacer(async function () {
			avisar($("aviso"), "Entrando...");
			var r = await pedir("/auth/v1/verify", { type: "email", email: correo, token: pin });
			if ([400, 401, 403, 422].includes(r.estado)) return avisar($("aviso"), "Ese código no es, o ya venció. Fíjate en el último correo que te llegó.", "mal");
			if (r.estado === 429) return avisar($("aviso"), "Demasiados intentos. Espera un momento.", "mal");
			var mal = problema(r) || (abrir(r.datos, correo) ? "" : "El servidor contestó algo raro. Prueba otra vez.");
			if (mal) return avisar($("aviso"), mal, "mal");
			avisar($("aviso"));
			enviado = 0;
			mostrar("adentro");
			await ediciones();
		});
	});

	$("salir").addEventListener("click", function () {
		hacer(async function () {
			var pase = sesion && sesion.pase;
			guardar(null);
			mostrar("correo");
			$("codigo").value = "";
			avisar($("aviso_canje"));
			avisar($("aviso"), "Cerraste la sesión.", "bien");
			if (pase) await pedir("/auth/v1/logout?scope=local", {}, pase);
		});
	});

	$("codigo").addEventListener("input", function () {
		// Los guiones se ponen solos; el cursor se queda junto a la letra que se escribió.
		var campo = $("codigo"), antes = limpiar(campo.value.slice(0, campo.selectionStart)).length;
		campo.value = conGuiones(campo.value);
		var lugar = antes + Math.floor(Math.max(antes - 1, 0) / 4);
		campo.setSelectionRange(lugar, lugar);
	});
	$("p_canje").addEventListener("submit", function (e) {
		e.preventDefault();
		var aviso = $("aviso_canje"), codigo = limpiar($("codigo").value);
		if (codigo.length < LARGO) return avisar(aviso, "Al código le faltan letras.", "mal");
		hacer(async function () {
			avisar(aviso, "Buscando...");
			var r = await conSesion("/rest/v1/rpc/canjear", { codigo: codigo });
			if (vencio()) return;
			var mal = problema(r);
			if (mal) return avisar(aviso, mal, "mal");
			var estado = r.datos && r.datos.estado;
			if (estado === "ok") {
				$("codigo").value = "";
				avisar(aviso, String(r.datos.edicion).toUpperCase() + " ya es tuya. Entra al juego con este correo y te espera ahí.", "bien");
				return ediciones();
			}
			avisar(aviso, {
				ya_la_tienes: "Ya tienes lo que trae ese código. No se gastó: puedes regalarlo.",
				usado: "Ese código ya se usó.",
				no_existe: "Ese código no existe. Revisa que esté bien escrito.",
				muchos_intentos: "Demasiados intentos. Prueba otra vez en una hora."
			}[estado] || "El servidor contestó algo raro. Prueba otra vez.", "mal");
		});
	});

	function pedirBorrar(si) { $("p_borrar").hidden = !si; $("borrar").hidden = si; $("confirma").value = ""; avisar($("aviso_borrar")); if (si) $("confirma").focus(); }
	$("borrar").addEventListener("click", function () { pedirBorrar(true); });
	$("no_borrar").addEventListener("click", function () { pedirBorrar(false); });
	$("p_borrar").addEventListener("submit", function (e) {
		e.preventDefault();
		if (!sesion || $("confirma").value.trim().toLowerCase() !== sesion.correo) return avisar($("aviso_borrar"), "Ese no es el correo de esta cuenta.", "mal");
		hacer(async function () {
			avisar($("aviso_borrar"), "Borrando...");
			var r = await conSesion("/rest/v1/rpc/borrar_mi_cuenta", {});
			if (vencio()) return;
			var mal = problema(r);
			if (mal) return avisar($("aviso_borrar"), "No se pudo borrar. " + mal, "mal");
			pedirBorrar(false);
			guardar(null);
			mostrar("correo");
			avisar($("aviso"), "Tu cuenta se borró.", "bien");
		});
	});

	if (sesion && sesion.renovador) { mostrar("adentro"); ediciones(); } else { guardar(null); mostrar("correo"); }
})();
