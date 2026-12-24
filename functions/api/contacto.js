// Recibe el formulario de AguaMunicipal y lo envía por correo con Resend.
// Requiere el secreto RESEND_API_KEY en Cloudflare Pages.
export async function onRequestPost({ request, env }) {
  const datos = await request.formData();
  const campo = (n) => String(datos.get(n) || "").trim().slice(0, 500);
  if (campo("web")) return Response.json({ ok: true });
  const nombre = campo("nombre"), municipio = campo("municipio"), cp = campo("cp"),
        provincia = campo("provincia"), email = campo("email"),
        telefono = campo("telefono"), contadores = campo("contadores"),
        situacion = campo("situacion");
  if (!nombre || !municipio || !email || !telefono) {
    return Response.json({ ok: false, error: "Faltan campos obligatorios" }, { status: 400 });
  }
  const texto = [
    "Nueva solicitud de información — AguaMunicipal", "",
    "Nombre y cargo: " + nombre,
    "Municipio: " + municipio + " (" + provincia + ")" + (cp ? " — CP " + cp : ""),
    "Correo: " + email,
    "Teléfono: " + telefono,
    "Contadores aproximados: " + contadores,
    "Situación actual: " + situacion,
  ].join("\n");
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + env.RESEND_API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "AguaMunicipal <formulario@deaguinaga.es>",
      to: ["agua@deaguinaga.es"],
      reply_to: email,
      subject: "Solicitud AguaMunicipal — " + municipio + " (" + provincia + ")",
      text: texto,
    }),
  });
  if (!r.ok) {
    return Response.json({ ok: false, error: "No se pudo enviar" }, { status: 502 });
  }
  return Response.json({ ok: true });
}
