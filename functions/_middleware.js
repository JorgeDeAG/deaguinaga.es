/* Vista previa y pestaña sin destripar la sorpresa.
   - Si el enlace lleva ?de=Nombre, el título que ven WhatsApp/Telegram
     dice quién envía la felicitación.
   - Si lleva ?nombre= (enlace de destinatario), el título de la pestaña
     y la descripción dejan de anunciar que se verá su nombre trazado;
     la portada sin parámetros conserva su título descriptivo.
   - Si lleva ?vista=en, la vista previa va en inglés.
   Los enlaces nuevos llevan el nombre del destinatario detrás de «#»,
   que no llega aquí.
   El nombre del destinatario no se pone en ningún título. */
export async function onRequest(context) {
  const url = new URL(context.request.url);
  const sender = (url.searchParams.get("de") || "").trim().slice(0, 28);
  const isRecipient = Boolean((url.searchParams.get("nombre") || "").trim());
  const en = url.searchParams.get("vista") === "en";
  const response = await context.next();
  if (!["/", "/felicitacion", "/felicitacion/"].includes(url.pathname) || (!sender && !isRecipient && !en)) return response;

  const previewTitle = en
    ? (sender || "Someone") + " has sent you a Christmas greeting"
    : (sender ? sender + " te ha" : "Te han") + " enviado una felicitación navideña";
  const tabTitle = sender || en ? previewTitle : "Una felicitación navideña para ti";
  const description = en
    ? "Open it: it's a Christmas surprise for you."
    : "Ábrela: es una sorpresa navideña para ti.";

  let rewriter = new HTMLRewriter()
    .on('meta[property="og:title"]', {
      element(el) { el.setAttribute("content", previewTitle); }
    })
    .on('meta[name="twitter:title"]', {
      element(el) { el.setAttribute("content", previewTitle); }
    });

  if (en) {
    rewriter = rewriter.on('meta[property="og:description"]', {
      element(el) { el.setAttribute("content", description); }
    });
  }

  if (isRecipient || en) {
    rewriter = rewriter
      .on("title", {
        element(el) { el.setInnerContent(tabTitle); }
      })
      .on('meta[name="description"]', {
        element(el) {
          el.setAttribute("content", description);
        }
      });
  }

  return rewriter.transform(response);
}
