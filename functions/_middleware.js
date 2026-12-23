/* Vista previa y pestaña sin destripar la sorpresa.
   - Si el enlace lleva ?de=Nombre, el título que ven WhatsApp/Telegram
     dice quién envía la felicitación.
   - Si lleva ?nombre= (enlace de destinatario), el título de la pestaña
     y la descripción dejan de anunciar que se verá su nombre trazado;
     la portada sin parámetros conserva su título descriptivo.
   El nombre del destinatario no se pone en ningún título. */
export async function onRequest(context) {
  const url = new URL(context.request.url);
  const sender = (url.searchParams.get("de") || "").trim().slice(0, 28);
  const isRecipient = Boolean((url.searchParams.get("nombre") || "").trim());
  if (url.pathname === "/" && isRecipient) {
    const dest = new URL("/felicitacion/", url.origin);
    dest.search = url.search;
    return Response.redirect(dest.toString(), 301);
  }
  const response = await context.next();
  if (!["/", "/felicitacion", "/felicitacion/"].includes(url.pathname) || (!sender && !isRecipient)) return response;

  const previewTitle = sender
    ? sender + " te ha enviado una felicitación navideña"
    : "Te han enviado una felicitación navideña";
  const tabTitle = sender
    ? sender + " te ha enviado una felicitación navideña"
    : "Una felicitación navideña para ti";

  let rewriter = new HTMLRewriter()
    .on('meta[property="og:title"]', {
      element(el) { el.setAttribute("content", previewTitle); }
    })
    .on('meta[name="twitter:title"]', {
      element(el) { el.setAttribute("content", previewTitle); }
    });

  if (isRecipient) {
    rewriter = rewriter
      .on("title", {
        element(el) { el.setInnerContent(tabTitle); }
      })
      .on('meta[name="description"]', {
        element(el) {
          el.setAttribute("content", "Ábrela: es una sorpresa navideña para ti.");
        }
      });
  }

  return rewriter.transform(response);
}
