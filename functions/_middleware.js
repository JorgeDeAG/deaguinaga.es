/* Vista previa personalizada al compartir: si el enlace lleva ?de=Nombre,
   el título que ven WhatsApp/Telegram dice quién envía la felicitación.
   El nombre del destinatario no se pone, para no estropear la sorpresa. */
export async function onRequest(context) {
  const url = new URL(context.request.url);
  const sender = (url.searchParams.get("de") || "").trim().slice(0, 28);
  const response = await context.next();
  if (!sender || url.pathname !== "/") return response;
  const title = sender + " te ha enviado una felicitación navideña";
  return new HTMLRewriter()
    .on('meta[property="og:title"]', {
      element(el) { el.setAttribute("content", title); }
    })
    .on('meta[name="twitter:title"]', {
      element(el) { el.setAttribute("content", title); }
    })
    .transform(response);
}
