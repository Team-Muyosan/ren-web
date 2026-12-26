// Lo único que hay que tocar para publicar. Todo lo de este archivo es público.
// La dirección y la clave "publishable" son las mismas del juego (scripts/cuenta/servidor_cuenta.gd).
// NUNCA poner acá la clave secret / service_role, contraseñas ni códigos de canje.
window.REN = {
	url: "https://mvmelhzwupnsxlzgamhw.supabase.co",
	clave: "sb_publishable_iYEvLV47ZBt1tmP58aGQww_fwy-goai",
	tienda: "",                            // Página del juego en la tienda (itch.io, Steam...). Vacío = "Muy pronto". No poner enlaces a un .exe o .zip
	trailer: "video/trailer.mp4",                           // Enlace de YouTube, o un video de esta carpeta (video/trailer.mp4). Vacío = "Tráiler en camino"
	compra: { gold: "", platinum: "" },    // Enlace de pago de cada edición. Vacío = "Todavía no está a la venta"
	redes: { YouTube: "", Instagram: "", TikTok: "", Discord: "" },  // Las vacías no se muestran
	contacto: ""                           // Un correo público del estudio (no el personal). Vacío = no se muestra
};
