// Muestra el correo de contacto, si hay uno en config.js.
if (REN.contacto) {
	var mail = document.getElementById("mail");
	mail.textContent = REN.contacto;
	mail.href = "mailto:" + REN.contacto;
	document.getElementById("contacto").hidden = false;
}
