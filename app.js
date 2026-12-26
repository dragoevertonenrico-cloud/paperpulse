/* =====================================================================
   PaperPulse — app.js
   Offline-first greeting-card studio: i18n, catalog, state, canvas
   render engine (auto-fit typography), preview stage controller.
   No external dependencies. Exposes window.PaperPulse for export-pdf.js.

   Step 1 scope: editorial studio UI + multilingual overflow fix.
   ===================================================================== */
(function () {
  "use strict";

  /* ------------------------------------------------------------------
     1. Fonts (Google Fonts with Latin-Extended, system fallbacks)
     ------------------------------------------------------------------ */
  const FONT = {
    display: "Fraunces, 'Iowan Old Style', Georgia, 'Times New Roman', serif",
    serif: "'Cormorant Garamond', 'Iowan Old Style', Georgia, 'Times New Roman', serif",
    sans: "'Plus Jakarta Sans', 'Helvetica Neue', Helvetica, Arial, sans-serif",
    ui: "'DM Sans', 'Helvetica Neue', Helvetica, Arial, sans-serif",
    script: "'Caveat', 'Segoe Script', 'Brush Script MT', cursive"
  };

  const SUPPORT_LS = (function () {
    try {
      const c = document.createElement("canvas").getContext("2d");
      c.letterSpacing = "2px";
      return c.letterSpacing === "2px";
    } catch (e) { return false; }
  })();

  /* ------------------------------------------------------------------
     2. Localized UI strings
     ------------------------------------------------------------------ */
  const T = {
    en: {
      brandTag: "Print-ready greeting cards",
      heroTitle: "Print-ready greeting cards, in four languages.",
      heroTagline: "Design a beautiful card in seconds, then export a copy-center-ready PDF — 3 mm bleed, crop marks and fold lines included.",
      langLabel: "Language", occasionLabel: "Occasion", styleLabel: "Style", detailsLabel: "Card details",
      fRecipient: "Recipient name", fSender: "Sender name", fMessage: "Message", fDate: "Date & signature", fGift: "Gift / flower note (optional)",
      presetHint: "Preset greetings", backupLabel: "Draft & backup", exportJson: "Backup preset (JSON)", importJson: "Restore preset",
      previewLabel: "Live preview", front: "Front", inside: "Inside", back: "Back", vAll: "All 3 panels", vSheet: "Print sheet",
      zoomLabel: "Zoom", zoomFit: "Fit", stageHint: "Edit on the left — the preview updates instantly.",
      free: "Free preview", unlocked: "Unlocked", markBack: "PaperPulse · free preview — unlock to remove",
      chipDpi: "300 DPI", chipBleed: "Bleed + crop marks", chipSizes: "A4 · US Letter · 5×7 · A6 · A5", chipOffline: "100% offline",
      artLabel: "Artwork & layers", artEnable: "Enable artwork layers",
      artAsset: "Artwork asset", artAssetAuto: "Auto (recommended)", artAssetNone: "None",
      artTint: "Background tint", artTexture: "Paper / foil texture", artTexOpacity: "Texture opacity",
      artTexAuto: "Auto", artTexNone: "None", artTexPaper: "Paper grain", artTexFoil: "Foil sheen", artTexDots: "Halftone dots", artTexLinen: "Linen weave",
      artAccent: "Accent", artAccNone: "None", artAccCorner: "Corner", artAccBadge: "Badge", artAccFrame: "Frame",
      artHint: "Layers are applied to the front, inside and back panels.",
      sympathyLocked: "Playful styles are disabled for sympathy cards.",
      sympathyLockedToast: "Disabled for sympathy & funeral — choose a calm style.",
      sympathyOverrideLabel: "Enable playful styles anyway",
      artAssetEmpty: "No local artwork found — using the built-in procedural art.",
      charUnit: "characters",
      sheetOutside: "folded — outside",
      exportBtn: "Export print-ready PDF",
      exportBarHint: "Print-ready PDF · 300 DPI · bleed & crop marks",
      mTitle: "Export print-ready PDF", mIntro: "High-resolution, vector-accurate pages. Choose a format below.",
      fHome: "Home print", fHomeDesc: "A4 / US Letter folded layout with guide lines",
      fShop: "Print shop", fShopDesc: "5×7 in, A6 or A5 with 3 mm bleed & crop marks",
      fMini: "Gift enclosure", fMiniDesc: "Compact mini-card for florists and gifts",
      paper: "Paper", size: "Size", download: "Download PDF (300 DPI)",
      hintHome: "Print both pages double-sided (flip on short edge), then fold along the dashed line. Page 1 = outside, page 2 = inside.",
      hintShop: "Each page is one flat side at trim size with 3 mm bleed, crop marks and embedded TrimBox / BleedBox. Print duplex for a folded card.",
      hintMini: "Two compact cards per set (front + message) with bleed and crop marks — ready to trim with scissors or a guillotine.",
      lockTitle: "Unlock Print-Ready PDF (No Watermark)",
      lockDesc: "Free exports carry a small studio mark on the back face. Unlock to remove it and support PaperPulse.",
      buySingle: "Buy Starter — single PDF", buyBundle: "Buy Pro — bundle (all sizes)",
      apply: "Apply", licOk: "Unlocked — watermark removed", licBad: "Invalid code",
      cfgTitle: "Checkout settings (Payhip URLs)", cfgSingle: "Starter — single PDF URL", cfgBundle: "Pro — bundle URL",
      faqTitle: "Frequently asked questions", faqSub: "Everything you need to print beautiful cards at home or at a copy center.",
      footTag: "offline-first card studio", footNote: "Runs entirely in your browser.",
      toastDraft: "Draft saved locally", toastImported: "Preset restored", toastUnlocked: "Unlocked — watermark removed", toastBadCode: "That unlock code is not valid", toastDone: "PDF exported",
      toastExportFail: "Could not build the PDF — please try again.",
      faq: [
        ["Are the PDFs really print-shop ready?", "Yes. Every export embeds a 3 mm bleed, crop marks and exact TrimBox / BleedBox, so copy centers can print straight from the file."],
        ["What paper works best?", "250–350 gsm matte card stock feels premium. For home printing, A4 or US Letter folded into A5 works beautifully."],
        ["Do I need an account or an internet connection?", "No. PaperPulse runs entirely in your browser and saves your draft locally, so it even works offline."],
        ["What happens when I unlock?", "You get watermark-free exports plus the bundle of every size and occasion."]
      ]
    },
    it: {
      brandTag: "Biglietti d'auguri pronti per la stampa",
      heroTitle: "Biglietti pronti per la stampa, in quattro lingue.",
      heroTagline: "Crea un biglietto raffinato in pochi secondi ed esporta un PDF pronto per la copisteria: abbondanza di 3 mm, crocini e linee di piega inclusi.",
      langLabel: "Lingua", occasionLabel: "Occasione", styleLabel: "Stile", detailsLabel: "Dettagli del biglietto",
      fRecipient: "Nome del destinatario", fSender: "Nome del mittente", fMessage: "Messaggio", fDate: "Data e firma", fGift: "Nota regalo / fiori (facoltativa)",
      presetHint: "Auguri predefiniti", backupLabel: "Bozza e backup", exportJson: "Backup preset (JSON)", importJson: "Ripristina preset",
      previewLabel: "Anteprima live", front: "Copertina", inside: "Interno", back: "Retro", vAll: "Tutti e 3 i pannelli", vSheet: "Foglio di stampa",
      zoomLabel: "Zoom", zoomFit: "Adatta", stageHint: "Modifica a sinistra — l'anteprima si aggiorna subito.",
      free: "Anteprima gratuita", unlocked: "Sbloccato", markBack: "PaperPulse · anteprima gratuita — sblocca per rimuovere",
      chipDpi: "300 DPI", chipBleed: "Abbondanza + crocini", chipSizes: "A4 · US Letter · 5×7 · A6 · A5", chipOffline: "100% offline",
      artLabel: "Grafica e livelli", artEnable: "Attiva livelli grafici",
      artAsset: "Elemento grafico", artAssetAuto: "Automatico (consigliato)", artAssetNone: "Nessuno",
      artTint: "Tinta di sfondo", artTexture: "Trama carta / foglia", artTexOpacity: "Opacità trama",
      artTexAuto: "Automatico", artTexNone: "Nessuna", artTexPaper: "Granulosità carta", artTexFoil: "Riflesso foglia oro", artTexDots: "Retino a punti", artTexLinen: "Trama lino",
      artAccent: "Accento", artAccNone: "Nessuno", artAccCorner: "Angolo", artAccBadge: "Sigillo", artAccFrame: "Cornice",
      artHint: "I livelli vengono applicati a copertina, interno e retro.",
      sympathyLocked: "Gli stili vivaci sono disattivati per i biglietti di condoglianze.",
      sympathyLockedToast: "Disattivato per condoglianze — scegli uno stile sobrio.",
      sympathyOverrideLabel: "Attiva comunque gli stili vivaci",
      artAssetEmpty: "Nessuna grafica locale trovata — uso la grafica procedurale integrata.",
      charUnit: "caratteri",
      sheetOutside: "piegato — esterno",
      exportBtn: "Esporta PDF pronto per la stampa",
      exportBarHint: "PDF pronto per la stampa · 300 DPI · abbondanza e crocini",
      mTitle: "Esporta PDF pronto per la stampa", mIntro: "Pagine ad alta risoluzione e precise. Scegli un formato.",
      fHome: "Stampa domestica", fHomeDesc: "A4 / Letter con piega e linee guida",
      fShop: "Tipografia", fShopDesc: "5×7\", A6 o A5 con 3 mm di abbondanza e crocini",
      fMini: "Allegato regalo", fMiniDesc: "Mini biglietto compatto per fiorai e regali",
      paper: "Carta", size: "Formato", download: "Scarica PDF (300 DPI)",
      hintHome: "Stampa entrambe le pagine in fronte-retro (rilegatura sul lato corto), poi piega lungo la linea tratteggiata. Pag. 1 = esterno, pag. 2 = interno.",
      hintShop: "Ogni pagina è un lato in piano alla misura finale, con 3 mm di abbondanza, crocini e TrimBox / BleedBox inclusi. Stampa in fronte-retro per un biglietto pieghevole.",
      hintMini: "Due biglietti compatti per set (copertina + messaggio) con abbondanza e crocini, pronti da tagliare.",
      lockTitle: "Sblocca il PDF pronto per la stampa (senza filigrana)",
      lockDesc: "Le esportazioni gratuite riportano un piccolo marchio sul retro. Sblocca per rimuoverlo e sostenere PaperPulse.",
      buySingle: "Acquista Starter — PDF singolo", buyBundle: "Acquista Pro — bundle (tutti i formati)",
      apply: "Applica", licOk: "Sbloccato — filigrana rimossa", licBad: "Codice non valido",
      cfgTitle: "Impostazioni cassa (URL Payhip)", cfgSingle: "Starter — URL PDF singolo", cfgBundle: "Pro — URL bundle",
      faqTitle: "Domande frequenti", faqSub: "Tutto ciò che serve per stampare biglietti splendidi a casa o in copisteria.",
      footTag: "studio di biglietti offline", footNote: "Funziona interamente nel tuo browser.",
      toastDraft: "Bozza salvata in locale", toastImported: "Preset ripristinato", toastUnlocked: "Sbloccato — filigrana rimossa", toastBadCode: "Codice di sblocco non valido", toastDone: "PDF esportato",
      toastExportFail: "Impossibile creare il PDF — riprova.",
      faq: [
        ["I PDF sono davvero pronti per la tipografia?", "Sì. Ogni esportazione include 3 mm di abbondanza, i crocini e i TrimBox / BleedBox corretti: la copisteria può stampare direttamente dal file."],
        ["Quale carta è la migliore?", "Una carta opaca da 250–350 g/m² dà un effetto premium. Per la stampa domestica, un A4 o Letter piegato in A5 è perfetto."],
        ["Serve un account o una connessione?", "No. PaperPulse funziona interamente nel browser e salva la bozza in locale, quindi va anche offline."],
        ["Cosa ottengo sbloccando?", "Esportazioni senza filigrana e il bundle con tutti i formati e le occasioni."]
      ]
    },
    es: {
      brandTag: "Tarjetas listas para imprimir",
      heroTitle: "Tarjetas listas para imprimir, en cuatro idiomas.",
      heroTagline: "Diseña una tarjeta preciosa en segundos y exporta un PDF listo para la copistería: sangrado de 3 mm, marcas de corte y líneas de plegado.",
      langLabel: "Idioma", occasionLabel: "Ocasión", styleLabel: "Estilo", detailsLabel: "Detalles de la tarjeta",
      fRecipient: "Nombre del destinatario", fSender: "Nombre del remitente", fMessage: "Mensaje", fDate: "Fecha y firma", fGift: "Nota de regalo / flores (opcional)",
      presetHint: "Felicitaciones predefinidas", backupLabel: "Borrador y copia", exportJson: "Copia de preset (JSON)", importJson: "Restaurar preset",
      previewLabel: "Vista previa", front: "Portada", inside: "Interior", back: "Trasera", vAll: "Los 3 paneles", vSheet: "Hoja de impresión",
      zoomLabel: "Zoom", zoomFit: "Ajustar", stageHint: "Edita a la izquierda — la vista previa se actualiza al instante.",
      free: "Vista previa gratis", unlocked: "Desbloqueado", markBack: "PaperPulse · vista previa gratis — desbloquea para quitarla",
      chipDpi: "300 DPI", chipBleed: "Sangrado + marcas de corte", chipSizes: "A4 · US Letter · 5×7 · A6 · A5", chipOffline: "100% sin conexión",
      artLabel: "Arte y capas", artEnable: "Activar capas de arte",
      artAsset: "Elemento gráfico", artAssetAuto: "Automático (recomendado)", artAssetNone: "Ninguno",
      artTint: "Tinte de fondo", artTexture: "Textura de papel / pan de oro", artTexOpacity: "Opacidad de textura",
      artTexAuto: "Automático", artTexNone: "Ninguna", artTexPaper: "Grano de papel", artTexFoil: "Brillo de pan de oro", artTexDots: "Trama de puntos", artTexLinen: "Trama de lino",
      artAccent: "Acento", artAccNone: "Ninguno", artAccCorner: "Esquina", artAccBadge: "Sello", artAccFrame: "Marco",
      artHint: "Las capas se aplican a la portada, el interior y la trasera.",
      sympathyLocked: "Los estilos alegres están desactivados en las tarjetas de condolencias.",
      sympathyLockedToast: "Desactivado para condolencias — elige un estilo sobrio.",
      sympathyOverrideLabel: "Activar igualmente los estilos alegres",
      artAssetEmpty: "No se encontró arte local: se usa el arte procedural integrado.",
      charUnit: "caracteres",
      sheetOutside: "plegado — exterior",
      exportBtn: "Exportar PDF listo para imprimir",
      exportBarHint: "PDF listo para imprimir · 300 DPI · sangrado y marcas de corte",
      mTitle: "Exportar PDF listo para imprimir", mIntro: "Páginas de alta resolución y precisas. Elige un formato.",
      fHome: "Impresión en casa", fHomeDesc: "A4 / Carta con plegado y guías",
      fShop: "Imprenta", fShopDesc: "5×7\", A6 o A5 con sangrado de 3 mm y marcas de corte",
      fMini: "Tarjeta regalo", fMiniDesc: "Mini tarjeta compacta para floristerías y regalos",
      paper: "Papel", size: "Tamaño", download: "Descargar PDF (300 DPI)",
      hintHome: "Imprime ambas páginas a doble cara (volteo por el lado corto) y pliega por la línea discontinua. Pág. 1 = exterior, pág. 2 = interior.",
      hintShop: "Cada página es una cara plana a tamaño final, con 3 mm de sangrado, marcas de corte y TrimBox / BleedBox incluidos. Imprime a doble cara para una tarjeta plegada.",
      hintMini: "Dos tarjetas compactas por set (portada + mensaje) con sangrado y marcas de corte, listas para recortar.",
      lockTitle: "Desbloquea el PDF sin marca de agua",
      lockDesc: "Las exportaciones gratuitas llevan una pequeña marca en la trasera. Desbloquéala para quitarla.",
      buySingle: "Comprar Starter — PDF individual", buyBundle: "Comprar Pro — pack (todos los tamaños)",
      apply: "Aplicar", licOk: "Desbloqueado — marca eliminada", licBad: "Código no válido",
      cfgTitle: "Ajustes de pago (URL de Payhip)", cfgSingle: "Starter — URL del PDF individual", cfgBundle: "Pro — URL del pack",
      faqTitle: "Preguntas frecuentes", faqSub: "Todo lo que necesitas para imprimir tarjetas preciosas en casa o en una copistería.",
      footTag: "estudio de tarjetas offline", footNote: "Funciona por completo en tu navegador.",
      toastDraft: "Borrador guardado localmente", toastImported: "Preset restaurado", toastUnlocked: "Desbloqueado — marca eliminada", toastBadCode: "Ese código no es válido", toastDone: "PDF exportado",
      toastExportFail: "No se pudo crear el PDF — inténtalo de nuevo.",
      faq: [
        ["¿Los PDF están realmente listos para imprenta?", "Sí. Cada exportación incluye sangrado de 3 mm, marcas de corte y TrimBox / BleedBox exactos, así que la copistería imprime directamente desde el archivo."],
        ["¿Qué papel es el mejor?", "Un cartulina mate de 250–350 g/m² se siente premium. Para casa, un A4 o Carta plegado en A5 queda perfecto."],
        ["¿Necesito cuenta o conexión?", "No. PaperPulse funciona en el navegador y guarda el borrador en local, así que funciona incluso sin conexión."],
        ["¿Qué obtengo al desbloquear?", "Exportaciones sin marca de agua y el pack con todos los tamaños y ocasiones."]
      ]
    },
    de: {
      brandTag: "Druckfertige Grußkarten",
      heroTitle: "Druckfertige Grußkarten, in vier Sprachen.",
      heroTagline: "Gestalte in Sekunden eine schöne Karte und exportiere eine druckfertige PDF — mit 3 mm Beschnitt, Schnittmarken und Faltlinien.",
      langLabel: "Sprache", occasionLabel: "Anlass", styleLabel: "Stil", detailsLabel: "Kartendetails",
      fRecipient: "Name des Empfängers", fSender: "Name des Absenders", fMessage: "Nachricht", fDate: "Datum & Unterschrift", fGift: "Geschenk- / Blumennotiz (optional)",
      presetHint: "Vorlagen-Grüße", backupLabel: "Entwurf & Backup", exportJson: "Vorlage sichern (JSON)", importJson: "Vorlage laden",
      previewLabel: "Live-Vorschau", front: "Vorderseite", inside: "Innenseite", back: "Rückseite", vAll: "Alle 3 Panels", vSheet: "Druckbogen",
      zoomLabel: "Zoom", zoomFit: "Einpassen", stageHint: "Links bearbeiten — die Vorschau aktualisiert sich sofort.",
      free: "Kostenlose Vorschau", unlocked: "Freigeschaltet", markBack: "PaperPulse · kostenlose Vorschau — zum Entfernen freischalten",
      chipDpi: "300 DPI", chipBleed: "Beschnitt + Schnittmarken", chipSizes: "A4 · US Letter · 5×7 · A6 · A5", chipOffline: "100% offline",
      artLabel: "Grafik & Ebenen", artEnable: "Grafik-Ebenen aktivieren",
      artAsset: "Grafik-Asset", artAssetAuto: "Automatisch (empfohlen)", artAssetNone: "Keine",
      artTint: "Hintergrundtönung", artTexture: "Papier- / Folientextur", artTexOpacity: "Textur-Deckkraft",
      artTexAuto: "Automatisch", artTexNone: "Keine", artTexPaper: "Papierkorn", artTexFoil: "Goldfolien-Glanz", artTexDots: "Halbton-Punkte", artTexLinen: "Leinengewebe",
      artAccent: "Akzent", artAccNone: "Keiner", artAccCorner: "Ecke", artAccBadge: "Siegel", artAccFrame: "Rahmen",
      artHint: "Die Ebenen werden auf Vorderseite, Innenseite und Rückseite angewendet.",
      sympathyLocked: "Verspielte Stile sind für Kondolenzkarten deaktiviert.",
      sympathyLockedToast: "Für Beileid deaktiviert — wähle einen ruhigen Stil.",
      sympathyOverrideLabel: "Verspielte Stile trotzdem aktivieren",
      artAssetEmpty: "Keine lokale Grafik gefunden — integrierte prozedurale Grafik wird verwendet.",
      charUnit: "Zeichen",
      sheetOutside: "gefaltet — außen",
      exportBtn: "Druckfertige PDF exportieren",
      exportBarHint: "Druckfertige PDF · 300 DPI · Beschnitt & Schnittmarken",
      mTitle: "Druckfertige PDF exportieren", mIntro: "Hochauflösende, präzise Seiten. Wähle ein Format.",
      fHome: "Druck zu Hause", fHomeDesc: "A4 / US Letter mit Falt- und Hilfslinien",
      fShop: "Druckerei", fShopDesc: "5×7\", A6 oder A5 mit 3 mm Beschnitt und Schnittmarken",
      fMini: "Geschenkbeilage", fMiniDesc: "Kompakte Mini-Karte für Floristen und Geschenke",
      paper: "Papier", size: "Format", download: "PDF herunterladen (300 DPI)",
      hintHome: "Beide Seiten beidseitig drucken (über die kurze Kante wenden) und entlang der gestrichelten Linie falten. Seite 1 = außen, Seite 2 = innen.",
      hintShop: "Jede Seite ist eine flache Seite in Endgröße mit 3 mm Beschnitt, Schnittmarken und TrimBox / BleedBox. Für eine gefaltete Karte beidseitig drucken.",
      hintMini: "Zwei kompakte Karten pro Set (Vorderseite + Nachricht) mit Beschnitt und Schnittmarken — bereit zum Zuschneiden.",
      lockTitle: "Druckfertige PDF freischalten (ohne Wasserzeichen)",
      lockDesc: "Kostenlose Exporte tragen eine kleine Studio-Marke auf der Rückseite. Freischalten, um sie zu entfernen.",
      buySingle: "Starter kaufen — einzelne PDF", buyBundle: "Pro kaufen — Bundle (alle Formate)",
      apply: "Anwenden", licOk: "Freigeschaltet — Wasserzeichen entfernt", licBad: "Ungültiger Code",
      cfgTitle: "Zahlungseinstellungen (Payhip-URLs)", cfgSingle: "Starter — URL einzelne PDF", cfgBundle: "Pro — URL Bundle",
      faqTitle: "Häufige Fragen", faqSub: "Alles, was du brauchst, um schöne Karten zu Hause oder in der Druckerei zu drucken.",
      footTag: "Offline-Kartenstudio", footNote: "Läuft vollständig in deinem Browser.",
      toastDraft: "Entwurf lokal gespeichert", toastImported: "Vorlage geladen", toastUnlocked: "Freigeschaltet — Wasserzeichen entfernt", toastBadCode: "Dieser Code ist ungültig", toastDone: "PDF exportiert",
      toastExportFail: "PDF konnte nicht erstellt werden — bitte erneut versuchen.",
      faq: [
        ["Sind die PDFs wirklich druckereifertig?", "Ja. Jeder Export enthält 3 mm Beschnitt, Schnittmarken und exakte TrimBox / BleedBox, sodass Copy-Shops direkt aus der Datei drucken können."],
        ["Welches Papier eignet sich am besten?", "Mattes Kartonpapier mit 250–350 g/m² wirkt hochwertig. Für zu Hause eignet sich ein auf A5 gefaltetes A4- oder Letter-Blatt."],
        ["Brauche ich ein Konto oder Internet?", "Nein. PaperPulse läuft komplett im Browser und speichert den Entwurf lokal — funktioniert also auch offline."],
        ["Was passiert beim Freischalten?", "Du erhältst Exporte ohne Wasserzeichen sowie das Bundle aller Formate und Anlässe."]
      ]
    }
  };

  /* ------------------------------------------------------------------
     3. Occasions & cultural copy
     ------------------------------------------------------------------ */
  const OCCASIONS = {
    birthday: {
      name: { en: "Birthday", it: "Compleanno", es: "Cumpleaños", de: "Geburtstag" },
      headline: { en: "Happy Birthday", it: "Buon Compleanno", es: "Feliz Cumpleaños", de: "Herzlichen Glückwunsch" },
      closing: { en: "With love", it: "Con affetto", es: "Con cariño", de: "In Liebe" },
      palette: { bg: "#FFFCF6", ink: "#2B2118", accent: "#D9744A", accent2: "#E3BE72", muted: "#9C7B57", soft: "#F7EADC" },
      presets: ["minimal", "botanical", "riso"],
      greetings: {
        en: ["Wishing you a day filled with joy and a year of beautiful moments. Happy Birthday!", "May your special day bring laughter, warmth, and everything you love most."],
        it: ["Ti auguro una giornata piena di gioia e un anno ricco di momenti meravigliosi. Buon compleanno!", "Che il tuo giorno speciale porti risate, calore e tutto ciò che ami di più."],
        es: ["Te deseo un día lleno de alegría y un año de momentos maravillosos. ¡Feliz cumpleaños!", "Que tu día especial traiga risas, calidez y todo lo que más quieres."],
        de: ["Ich wünsche dir einen Tag voller Freude und ein Jahr voller schöner Momente. Herzlichen Glückwunsch zum Geburtstag!", "Möge dein besonderer Tag Lachen, Wärme und alles, was du liebst, bringen."]
      }
    },
    wedding: {
      name: { en: "Wedding", it: "Matrimonio", es: "Boda", de: "Hochzeit" },
      headline: { en: "Wedding Day", it: "Giorno di Nozze", es: "Día de Boda", de: "Hochzeitstag" },
      closing: { en: "With love and best wishes", it: "Con affetto e i migliori auguri", es: "Con cariño y nuestros mejores deseos", de: "In Liebe und mit den besten Wünschen" },
      palette: { bg: "#FFFCF6", ink: "#33362E", accent: "#8FA88B", accent2: "#D9B7A8", muted: "#8A8F80", soft: "#F0EFE6" },
      presets: ["botanical", "goldfoil", "minimal"],
      greetings: {
        en: ["Congratulations on your marriage! May your love grow deeper with every passing year.", "Two hearts, one journey. Wishing you a lifetime of love and togetherness."],
        it: ["Congratulazioni per il vostro matrimonio! Che il vostro amore cresca ogni anno di più.", "Due cuori, un cammino. Vi auguriamo una vita di amore e complicità."],
        es: ["¡Enhorabuena por vuestro matrimonio! Que vuestro amor crezca cada año.", "Dos corazones, un camino. Os deseamos toda una vida de amor."],
        de: ["Herzlichen Glückwunsch zur Hochzeit! Möge eure Liebe mit jedem Jahr wachsen.", "Zwei Herzen, ein Weg. Wir wünschen euch ein Leben voller Liebe."]
      }
    },
    sympathy: {
      name: { en: "Sympathy & Funeral", it: "Condoglianze", es: "Condolencias", de: "Trauer" },
      headline: { en: "In Loving Memory", it: "In Memoria", es: "En Memoria", de: "In Gedenken" },
      closing: { en: "With deepest sympathy", it: "Con sentite condoglianze", es: "Con nuestro más sentido pésame", de: "Mit aufrichtigem Beileid" },
      palette: { bg: "#F7F7F4", ink: "#2E2E2C", accent: "#6B7280", accent2: "#9CA3AF", muted: "#7C8079", soft: "#EFEFEB" },
      presets: ["linen", "minimal", "swiss"],
      greetings: {
        en: ["With heartfelt condolences. Our thoughts are with you during this difficult time.", "We are deeply sorry for your loss. May you find comfort in the memories you hold dear."],
        it: ["Con le più sentite condoglianze. I nostri pensieri sono con voi in questo momento difficile.", "Siamo profondamente dispiaciuti per la vostra perdita. Che i ricordi più cari vi portino conforto."],
        es: ["Con nuestro más sentido pésame. Nuestros pensamientos están con ustedes en este momento difícil.", "Sentimos mucho vuestra pérdida. Que los recuerdos más queridos os traigan consuelo."],
        de: ["Mit aufrichtigem Beileid. Unsere Gedanken sind in dieser schweren Zeit bei euch.", "Wir sind zutiefst betroffen über euren Verlust. Mögen die lieben Erinnerungen euch Trost spenden."]
      }
    },
    baptism: {
      name: { en: "Baptism", it: "Battesimo", es: "Bautizo", de: "Taufe" },
      headline: { en: "Baptism Day", it: "Battesimo", es: "Bautizo", de: "Taufe" },
      closing: { en: "With love and blessings", it: "Con affetto e benedizioni", es: "Con cariño y bendiciones", de: "In Liebe und mit Segen" },
      palette: { bg: "#FBFDFF", ink: "#2A3547", accent: "#7FA6C9", accent2: "#E0D2B8", muted: "#7E8B9B", soft: "#EAF1F8" },
      presets: ["botanical", "minimal", "goldfoil"],
      greetings: {
        en: ["Congratulations on this blessed day. May your child grow in faith, love, and light.", "Wishing you joy on this special day of baptism and a future full of blessings."],
        it: ["Congratulazioni per questa giornata benedetta. Che il vostro bambino cresca nella fede, nell'amore e nella luce.", "Vi auguriamo gioia in questo giorno speciale del battesimo e un futuro pieno di benedizioni."],
        es: ["Enhorabuena por este día tan bendecido. Que vuestro hijo crezca en la fe, el amor y la luz.", "Os deseamos alegría en este día tan especial del bautizo y un futuro lleno de bendiciones."],
        de: ["Herzlichen Glückwunsch zu diesem gesegneten Tag. Möge euer Kind in Glaube, Liebe und Licht heranwachsen.", "Wir wünschen euch Freude an diesem besonderen Tag der Taufe und eine Zukunft voller Segen."]
      }
    },
    mothersday: {
      name: { en: "Mother's Day", it: "Festa della Mamma", es: "Día de la Madre", de: "Muttertag" },
      headline: { en: "Happy Mother's Day", it: "Buona Festa della Mamma", es: "Feliz Día de la Madre", de: "Alles Liebe zum Muttertag" },
      closing: { en: "With all my love", it: "Con tutto il mio affetto", es: "Con todo mi cariño", de: "In tiefer Verbundenheit" },
      palette: { bg: "#FFFBFB", ink: "#3A2A34", accent: "#D98BA6", accent2: "#E9C9A8", muted: "#9A7E8B", soft: "#F9ECEF" },
      presets: ["botanical", "minimal", "goldfoil"],
      greetings: {
        en: ["Happy Mother's Day to the most wonderful mum. Thank you for everything you do.", "For all the love you give so freely, today we celebrate you. With all our love."],
        it: ["Buona Festa della Mamma alla mamma più meravigliosa. Grazie per tutto ciò che fai.", "Per tutto l'amore che doni ogni giorno, oggi ti celebriamo. Con tutto il nostro affetto."],
        es: ["Feliz Día de la Madre a la mejor madre del mundo. Gracias por todo lo que haces.", "Por todo el amor que das cada día, hoy te celebramos. Con todo nuestro cariño."],
        de: ["Alles Liebe zum Muttertag an die wunderbarste Mama. Danke für alles, was du tust.", "Für all die Liebe, die du so großzügig gibst, feiern wir dich heute. In tiefer Verbundenheit."]
      }
    },
    graduation: {
      name: { en: "Graduation", it: "Laurea", es: "Graduación", de: "Abschluss" },
      headline: { en: "Congratulations, Graduate", it: "Congratulazioni, Dottore", es: "¡Enhorabuena, Graduado!", de: "Glückwunsch zum Abschluss" },
      closing: { en: "Congratulations", it: "Congratulazioni", es: "Enhorabuena", de: "Herzlichen Glückwunsch" },
      palette: { bg: "#FCFCFA", ink: "#22262B", accent: "#3E6C8E", accent2: "#C9A227", muted: "#7C8288", soft: "#EAF0F4" },
      presets: ["swiss", "minimal", "goldfoil"],
      greetings: {
        en: ["Congratulations on your graduation! Wishing you every success in the exciting journey ahead.", "A well-deserved celebration for all your hard work. Here's to your bright future!"],
        it: ["Congratulazioni per la tua laurea! Ti auguriamo ogni successo nel cammino che ti attende.", "Una festa più che meritata per tutto il tuo impegno. Al tuo luminoso futuro!"],
        es: ["¡Enhorabuena por tu graduación! Te deseamos mucho éxito en el camino que comienza.", "Una celebración bien merecida por todo tu esfuerzo. ¡Por un futuro brillante!"],
        de: ["Herzlichen Glückwunsch zum Abschluss! Wir wünschen dir viel Erfolg auf deinem weiteren Weg.", "Ein wohlverdientes Fest für all deine Mühe. Auf eine glänzende Zukunft!"]
      }
    },
    thankyou: {
      name: { en: "Thank You", it: "Ringraziamento", es: "Agradecimiento", de: "Dankeschön" },
      headline: { en: "Thank You", it: "Grazie di Cuore", es: "Muchas Gracias", de: "Vielen Dank" },
      closing: { en: "With gratitude", it: "Con gratitudine", es: "Con gratitud", de: "Mit Dankbarkeit" },
      palette: { bg: "#FFFDF9", ink: "#2E2A24", accent: "#B5633F", accent2: "#8FA37E", muted: "#8C8271", soft: "#F6EFE6" },
      presets: ["minimal", "botanical", "riso"],
      greetings: {
        en: ["Thank you from the bottom of my heart for your kindness and generosity.", "Your thoughtfulness means more than words can say. With sincere gratitude."],
        it: ["Grazie di cuore per la tua gentilezza e generosità.", "Il tuo pensiero vale più di ogni parola. Con sincera gratitudine."],
        es: ["Muchas gracias de corazón por tu amabilidad y generosidad.", "Tu detalle significa más de lo que las palabras pueden expresar. Con sincera gratitud."],
        de: ["Von Herzen danke für deine Freundlichkeit und Großzügigkeit.", "Deine Aufmerksamkeit bedeutet mehr, als Worte sagen können. Mit aufrichtigem Dank."]
      }
    },
    babyshower: {
      name: { en: "Baby Shower", it: "Baby Shower", es: "Baby Shower", de: "Baby Shower" },
      headline: { en: "Oh, Baby!", it: "Benvenuto Bebè", es: "¡Bienvenido, Bebé!", de: "Hallo, Baby!" },
      closing: { en: "With love", it: "Con affetto", es: "Con cariño", de: "In Liebe" },
      palette: { bg: "#FFFDFB", ink: "#3A3340", accent: "#E3A6B8", accent2: "#A7C4D9", muted: "#948A93", soft: "#FBECF1" },
      presets: ["botanical", "minimal", "riso"],
      greetings: {
        en: ["A little one is on the way — wishing you joy, rest, and so much love.", "So excited to celebrate the newest arrival. Best wishes for your growing family!"],
        it: ["Un piccolo è in arrivo: ti auguriamo gioia, riposo e tanto amore.", "Che gioia festeggiare il nuovo arrivo. I migliori auguri alla vostra famiglia!"],
        es: ["Un bebé está en camino: te deseamos alegría, descanso y mucho amor.", "Qué ilusión celebrar la nueva llegada. ¡Nuestros mejores deseos para la familia!"],
        de: ["Ein kleines Wunder ist unterwegs — wir wünschen euch Freude, Ruhe und ganz viel Liebe.", "Wie schön, den neuen Erdenbürger zu feiern. Alles Gute für eure wachsende Familie!"]
      }
    }
  };

  const STYLE_NAMES = {
    minimal: { en: "Minimal Editorial", it: "Editoriale Minimal", es: "Editorial Minimal", de: "Minimal-Editorial" },
    botanical: { en: "Botanical Watercolor", it: "Acquerello Botanico", es: "Acuarela Botánica", de: "Botanisches Aquarell" },
    goldfoil: { en: "Gold Foil Accent", it: "Accento in Foglia d'Oro", es: "Detalle en Pan de Oro", de: "Goldfolie-Akzent" },
    swiss: { en: "Modern Swiss", it: "Moderno Svizzero", es: "Moderno Suizo", de: "Modernes Swiss" },
    riso: { en: "Retro Risograph", it: "Risograph Retrò", es: "Risograph Retro", de: "Retro-Risograph" },
    linen: { en: "Linen & Serif", it: "Lino e Serif", es: "Lino y Serif", de: "Leinen & Serif" }
  };
  const STYLE_KEYS = ["minimal", "botanical", "goldfoil", "swiss", "riso", "linen"];

  /* Sympathy guard: playful / party styles must never slip onto a
     sympathy card without an explicit opt-in (state.sympathyOverride). */
  const GUARDED_OCCASION = "sympathy";
  const PLAYFUL_STYLES = ["riso", "goldfoil", "botanical"];
  function isPlayfulStyle(key) { return PLAYFUL_STYLES.indexOf(key) !== -1; }
  function styleAllowed(occKey, styleKey, override) {
    if (occKey !== GUARDED_OCCASION) return true;
    if (!isPlayfulStyle(styleKey)) return true;
    return override === true;
  }

  const SAMPLES = {
    en: { name: "Emily", sender: "The Wilson Family" },
    it: { name: "Giulia", sender: "La famiglia Rossi" },
    es: { name: "Lucía", sender: "La familia García" },
    de: { name: "Lena", sender: "Familie Müller" }
  };
  const LOCALES = { en: "en-US", it: "it-IT", es: "es-ES", de: "de-DE" };

  /* ------------------------------------------------------------------
     4. State & persistence
     ------------------------------------------------------------------ */
  const STORE_KEY = "paperpulse.draft.v1";
  const LIC_KEY = "paperpulse.license.v1";

  /* Payhip checkout products — Starter ($3.99) / Pro ($9.99) */
  const PAYHIP_STARTER = "https://payhip.com/b/9CFMg";
  const PAYHIP_PRO = "https://payhip.com/b/LmCrn";
  /* Valid license keys -> tier (matched case-insensitively after trim) */
  const LICENSE_KEYS = { "PP-STR-2027-A1B2-C3D4": "starter", "PP-PRO-2027-X9Y8-Z7W6": "pro" };
  const TIER_NAME = { starter: "Starter", pro: "Pro" };

  /* locale-aware card date, e.g. "26 December 2026" / "26 dicembre 2026" */
  function formatDate(date, lang) {
    try {
      return new Intl.DateTimeFormat(LOCALES[lang] || "en-US", { day: "numeric", month: "long", year: "numeric" }).format(date);
    } catch (e) { return date.toDateString(); }
  }
  function defaultDate(lang) { return formatDate(new Date(), lang); }

  /* modular artwork layer stack (shared across front / inside / back panels) */
  function defaultArt() {
    return { enabled: true, asset: "auto", tint: 0, texture: "auto", textureOpacity: 0.18, accent: "none" };
  }
  function normalizeArt(a) {
    const d = defaultArt();
    if (a && typeof a === "object") Object.assign(d, a);
    if (typeof d.tint !== "number") d.tint = 0;
    if (typeof d.textureOpacity !== "number") d.textureOpacity = 0.18;
    return d;
  }

  function defaultState() {
    const lang = "en";
    return {
      lang, occasion: "birthday", preset: OCCASIONS.birthday.presets[0],
      recipient: "", sender: "", message: OCCASIONS.birthday.greetings[lang][0],
      date: defaultDate(lang), dateAuto: true, gift: "",
      theme: "light",
      view: "all", zoom: "1",
      art: defaultArt(), sympathyOverride: false,
      payhipSingle: PAYHIP_STARTER,
      payhipBundle: PAYHIP_PRO
    };
  }

  let state = defaultState();
  let unlocked = false;
  let unlockCode = "";
  let unlockedTier = null;

  function loadDraft() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) { const d = JSON.parse(raw); Object.assign(state, d); }
    } catch (e) {}
    try { unlockCode = localStorage.getItem(LIC_KEY) || ""; } catch (e) { unlockCode = ""; }
    state.art = normalizeArt(state.art);
    state.sympathyOverride = state.sympathyOverride === true;
    /* migrate stale placeholder checkout URLs (old paperpulse-single/bundle) to the configured products */
    if (!state.payhipSingle || /paperpulse-single/i.test(state.payhipSingle)) state.payhipSingle = PAYHIP_STARTER;
    if (!state.payhipBundle || /paperpulse-bundle/i.test(state.payhipBundle)) state.payhipBundle = PAYHIP_PRO;
    if (unlockCode && validateLicense(unlockCode)) { unlocked = true; unlockedTier = licenseTier(unlockCode); }
  }

  let saveTimer = null;
  function saveDraft() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); toast(T[state.lang].toastDraft); } catch (e) {}
    }, 700);
  }

  /* ------------------------------------------------------------------
     5. Canvas text helpers
     ------------------------------------------------------------------ */
  function ctxFont(o) {
    return (o.italic ? "italic " : "") + (o.weight || 400) + " " + o.size + "px " + (o.family || FONT.serif);
  }
  function measureWidth(ctx, str, o) {
    ctx.save();
    ctx.font = ctxFont(o);
    let w;
    if (SUPPORT_LS) {
      if (o.spacing) ctx.letterSpacing = o.spacing + "px";  /* measure exactly as we render */
      w = ctx.measureText(str).width;
    } else {
      w = ctx.measureText(str).width;
      if (o.spacing) w += o.spacing * String(str).length;
    }
    ctx.restore();
    return w;
  }
  function drawLine(ctx, str, x, y, o) {
    ctx.save();
    ctx.font = ctxFont(o);
    ctx.fillStyle = o.color || "#000";
    ctx.textAlign = o.align || "center";
    ctx.textBaseline = o.baseline || "alphabetic";
    const sp = o.spacing || 0;
    if (sp) {
      if (SUPPORT_LS) { ctx.letterSpacing = sp + "px"; ctx.fillText(str, x, y); }
      else drawSpaced(ctx, str, x, y, sp, o.align || "center");
    } else ctx.fillText(str, x, y);
    ctx.restore();
  }
  function drawSpaced(ctx, str, x, y, sp, align) {
    const chars = Array.from(str);
    const widths = chars.map(function (ch) { return ctx.measureText(ch).width; });
    const total = widths.reduce(function (a, b) { return a + b; }, 0) + sp * Math.max(0, chars.length - 1);
    let cx = align === "center" ? x - total / 2 : align === "right" ? x - total : x;
    ctx.textAlign = "left";
    for (let i = 0; i < chars.length; i++) { ctx.fillText(chars[i], cx, y); cx += widths[i] + sp; }
  }

  /* word wrap with character-level fallback for very long words */
  function wrapLines(ctx, text, maxW, o) {
    const out = [];
    const paras = String(text == null ? "" : text).split(/\n/);
    for (let pi = 0; pi < paras.length; pi++) {
      const words = paras[pi].split(/\s+/).filter(Boolean);
      if (!words.length) { out.push(""); continue; }
      let line = "";
      for (let i = 0; i < words.length; i++) {
        const w = words[i];
        if (measureWidth(ctx, w, o) > maxW) {
          if (line) { out.push(line); line = ""; }
          let cur = "";
          const chs = Array.from(w);
          for (let k = 0; k < chs.length; k++) {
            if (cur && measureWidth(ctx, cur + chs[k], o) > maxW) { out.push(cur); cur = chs[k]; }
            else cur += chs[k];
          }
          line = cur;
          continue;
        }
        const test = line ? line + " " + w : w;
        if (measureWidth(ctx, test, o) > maxW) { out.push(line); line = w; }
        else line = test;
      }
      if (line) out.push(line);
    }
    return out;
  }

  /* word-level wrap only: never splits a word mid-syllable (cover titles) */
  function wrapLinesNoBreak(ctx, text, maxW, o) {
    const out = [];
    const paras = String(text == null ? "" : text).split(/\n/);
    for (let pi = 0; pi < paras.length; pi++) {
      const words = paras[pi].split(/\s+/).filter(Boolean);
      if (!words.length) { out.push(""); continue; }
      let line = "";
      for (let i = 0; i < words.length; i++) {
        const test = line ? line + " " + words[i] : words[i];
        if (line && measureWidth(ctx, test, o) > maxW) { out.push(line); line = words[i]; }
        else line = test;
      }
      if (line) out.push(line);
    }
    return out;
  }

  /* auto-fit a single line: shrink until it fits maxW */
  function fitLineSize(ctx, text, o) {
    const maxW = o.maxW || Infinity;
    let size = o.size;
    const min = o.min != null ? o.min : size * 0.5;
    const step = o.step || Math.max(0.4, size * 0.03);
    if (measureWidth(ctx, text, Object.assign({}, o, { size: size })) <= maxW) return size;
    while (size > min) {
      size -= step;
      if (measureWidth(ctx, text, Object.assign({}, o, { size: size })) <= maxW) return size;
    }
    return min;
  }

  /* auto-fit a paragraph: shrink until it fits maxW (wrap) and maxH */
  function fitPara(ctx, text, o, maxH) {
    const lhR = o.lh || 1.5;
    const maxLines = o.maxLines || 99;
    let size = o.size;
    const min = o.min != null ? o.min : size * 0.55;
    const step = o.step || Math.max(0.4, size * 0.035);
    const limitH = maxH || Infinity;
    function calc(sz) {
      const lines = wrapLines(ctx, text, o.maxW || Infinity, Object.assign({}, o, { size: sz }));
      const lh = sz * lhR;
      return { lines: lines, lh: lh, height: lines.length * lh };
    }
    let c = calc(size);
    let guard = 0;
    while (size > min && (c.height > limitH || c.lines.length > maxLines) && guard++ < 500) {
      size -= step; c = calc(size);
    }
    return { size: size, lines: c.lines, lh: c.lh, height: c.height };
  }

  /* auto-fit a cover title: scale smoothly down (100% -> 58%) until it sits
     on 1–2 clean lines — never breaking a word mid-syllable, never clipping */
  function fitCoverTitle(ctx, text, o, maxH) {
    const maxW = o.maxW || Infinity;
    const maxLines = o.maxLines || 2;
    const lhR = o.lh || 1.05;
    const start = o.size;
    const floor = o.floor != null ? o.floor : 0.58;   /* minimum scale of the original size */
    const minSize = start * floor;
    const step = Math.max(0.3, start * 0.02);
    const limitH = maxH || Infinity;
    function plan(sz) {
      const lines = wrapLinesNoBreak(ctx, text, maxW, Object.assign({}, o, { size: sz }));
      let okW = true;
      for (let i = 0; i < lines.length; i++) {
        if (measureWidth(ctx, lines[i], Object.assign({}, o, { size: sz })) > maxW) { okW = false; break; }
      }
      const h = Math.max(1, lines.length) * sz * lhR;
      return { lines: lines, h: h, ok: okW && lines.length <= maxLines && h <= limitH };
    }
    let size = start, p = plan(size), guard = 0;
    while (!p.ok && size > minSize && guard++ < 400) { size -= step; p = plan(size); }
    /* rare long words: keep shrinking below the floor rather than break or clip a word */
    while (!p.ok && size > start * 0.3 && guard++ < 900) { size -= step; p = plan(size); }
    if (!p.ok) { size = start * 0.3; p = plan(size); }
    return { size: size, lines: p.lines, lh: size * lhR, height: p.lines.length * size * lhR };
  }

  /* ---- layout parts ------------------------------------------------- */
  /* Each part is { h, draw(yTop) } — heights are measured so nothing clips. */
  function mkLine(ctx, text, o) {
    const size = fitLineSize(ctx, text, o);
    /* if the line still can't fit at the minimum size, wrap it (never clip) */
    const lines = wrapLines(ctx, text, o.maxW || Infinity, Object.assign({}, o, { size: size }));
    const lh = size * (o.lh || 1.1);
    return {
      h: Math.max(1, lines.length) * lh, size: size, lines: lines,
      draw: function (yTop) {
        let y = yTop + size * 0.8;
        for (let i = 0; i < lines.length; i++) { drawLine(ctx, lines[i], o.x, y, Object.assign({}, o, { size: size })); y += lh; }
      }
    };
  }
  function mkPara(ctx, text, o, maxH) {
    const f = fitPara(ctx, text, o, maxH);
    return {
      h: f.height, size: f.size, lines: f.lines,
      draw: function (yTop) {
        let y = yTop + f.size * 0.8;
        for (let i = 0; i < f.lines.length; i++) { drawLine(ctx, f.lines[i], o.x, y, Object.assign({}, o, { size: f.size })); y += f.lh; }
      }
    };
  }
  function mkCoverTitle(ctx, text, o, maxH) {
    const f = fitCoverTitle(ctx, text, o, maxH);
    return {
      h: f.height, size: f.size, lines: f.lines,
      draw: function (yTop) {
        let y = yTop + f.size * 0.8;
        for (let i = 0; i < f.lines.length; i++) { drawLine(ctx, f.lines[i], o.x, y, Object.assign({}, o, { size: f.size })); y += f.lh; }
      }
    };
  }
  function mkRule(ctx, width, color, o) {
    o = o || {};
    const lw = o.lw || 1;
    const h = o.h || Math.max(lw * 2, 6);
    return { h: h, draw: function (yTop) { rule(ctx, o.cx - width / 2, yTop + h / 2, width, color, lw); } };
  }
  function mkDivider(ctx, width, color, o) {
    o = o || {};
    const h = o.h || 10;
    return { h: h, draw: function (yTop) { divider(ctx, o.cx, yTop + h / 2, width, color); } };
  }
  function mkSpace(h) { return { h: h, draw: function () {} }; }

  /* arrange parts vertically inside an area; returns next y */
  function arrange(area, parts, opt) {
    opt = opt || {};
    let gap = opt.gap || 0;
    let total = 0;
    for (let i = 0; i < parts.length; i++) total += parts[i].h;
    total += gap * Math.max(0, parts.length - 1);
    let y;
    if (opt.align === "top") y = area.y;
    else if (opt.align === "bottom") y = area.y + area.h - total;
    else y = area.y + (area.h - total) / 2;
    if (total > area.h && parts.length > 1) { gap = 0; if (opt.align === "center") y = area.y; }
    if (y < area.y) y = area.y;
    for (let i = 0; i < parts.length; i++) { parts[i].draw(y); y += parts[i].h + gap; }
    return y;
  }
  function partsHeight(parts, gap) {
    let t = 0;
    for (let i = 0; i < parts.length; i++) t += parts[i].h;
    return t + gap * Math.max(0, parts.length - 1);
  }

  /* ---- decorative primitives --------------------------------------- */
  function rule(ctx, x, y, w, color, lw) {
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw || 1;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke(); ctx.restore();
  }
  function softRule(ctx, x, y, w, color, lw) {
    ctx.save(); ctx.strokeStyle = color; ctx.globalAlpha = 0.5; ctx.lineWidth = lw || 1;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke(); ctx.restore();
  }
  function divider(ctx, cx, y, width, color) {
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(cx - width / 2, y); ctx.lineTo(cx - width * 0.12, y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + width * 0.12, y); ctx.lineTo(cx + width / 2, y); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, y, Math.max(1, width * 0.045), 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill();
    ctx.restore();
  }

  /* ------------------------------------------------------------------
     6. Palettes, textures & the modular artwork layer stack
     ------------------------------------------------------------------ */
  function effPalette(cfg) { return cfg.palette; }

  /* --- texture overlays -------------------------------------------- */
  function paperTexture(ctx, rect, kind, opacity) {
    const a = opacity == null ? 0.16 : opacity;
    if (!kind || kind === "none" || a <= 0) return;
    ctx.save();
    if (kind === "linen") {
      ctx.globalAlpha = a; ctx.strokeStyle = "#000"; ctx.lineWidth = 1;
      for (let x = rect.x; x < rect.x + rect.w; x += 5) { ctx.beginPath(); ctx.moveTo(x, rect.y); ctx.lineTo(x, rect.y + rect.h); ctx.stroke(); }
      for (let y = rect.y; y < rect.y + rect.h; y += 5) { ctx.beginPath(); ctx.moveTo(rect.x, y); ctx.lineTo(rect.x + rect.w, y); ctx.stroke(); }
    } else if (kind === "dots") {
      ctx.globalAlpha = a; ctx.fillStyle = "#000";
      for (let y = rect.y; y < rect.y + rect.h; y += 9) {
        for (let x = rect.x; x < rect.x + rect.w; x += 9) { ctx.beginPath(); ctx.arc(x, y, 1.1, 0, Math.PI * 2); ctx.fill(); }
      }
    } else if (kind === "foil") {
      ctx.globalAlpha = a;
      const g = ctx.createLinearGradient(rect.x, rect.y, rect.x + rect.w, rect.y + rect.h);
      g.addColorStop(0, "rgba(255,236,180,0)");
      g.addColorStop(0.45, "rgba(255,247,214,0.9)");
      g.addColorStop(0.55, "rgba(255,236,180,0.15)");
      g.addColorStop(1, "rgba(255,236,180,0)");
      ctx.fillStyle = g; ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
      ctx.strokeStyle = "rgba(255,255,255,0.45)"; ctx.lineWidth = 1;
      for (let x = rect.x - rect.h; x < rect.x + rect.w; x += 15) { ctx.beginPath(); ctx.moveTo(x, rect.y); ctx.lineTo(x + rect.h, rect.y + rect.h); ctx.stroke(); }
    } else { /* paper grain */
      ctx.globalAlpha = a; ctx.fillStyle = "#000";
      const n = Math.min(1500, Math.max(0, Math.round(rect.w * rect.h / 110)));
      for (let i = 0; i < n; i++) {
        const x = rect.x + ((i * 97) % rect.w);
        const y = rect.y + ((i * 173) % rect.h);
        ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.restore();
  }
  function textureFor(cfg) {
    const a = cfg.art;
    if (!a || a.texture !== "auto") return a ? a.texture : "none";
    const s = cfg.style;
    if (s === "linen") return "linen";
    if (s === "goldfoil") return "foil";
    if (s === "riso") return "dots";
    return "paper";
  }

  /* --- procedural artwork fallback (never depends on the network) --- */
  function artSeedFor(cfg) {
    const s = cfg.style;
    if (s === "botanical") return "botanical";
    if (s === "goldfoil") return "foil";
    if (s === "riso") return "riso";
    if (s === "linen") return state.occasion === "sympathy" ? "memory" : "botanical";
    if (s === "swiss") return "swiss";
    return "ornament";
  }
  function leaf(ctx, x, y, r, rot, color, alpha) {
    ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = color;
    ctx.translate(x, y); ctx.rotate(rot);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function drawProceduralArt(ctx, rect, P, kind) {
    ctx.save();
    const W = rect.w, H = rect.h;
    if (kind === "botanical") {
      const baseX = rect.x + W * 0.74, baseY = rect.y + H * 0.98;
      for (let s = 0; s < 3; s++) {
        const lean = (s - 1) * W * 0.07;
        const topY = rect.y + H * (0.16 + s * 0.06);
        ctx.globalAlpha = 0.45; ctx.strokeStyle = P.accent2; ctx.lineWidth = Math.max(1, W * 0.004);
        ctx.beginPath(); ctx.moveTo(baseX + lean, baseY);
        ctx.quadraticCurveTo(baseX + lean * 1.5, rect.y + H * 0.5, baseX + lean * 2, topY); ctx.stroke();
        for (let l = 0; l < 4; l++) {
          const t = 0.28 + l * 0.17;
          const lx = baseX + lean * (1 + t * 1.6), ly = baseY - (baseY - topY) * t;
          leaf(ctx, lx, ly, W * 0.03, 0, P.accent2, 0.35);
          leaf(ctx, lx, ly, W * 0.02, 0, P.accent, 0.30);
        }
      }
      const bx = baseX - W * 0.02, by = rect.y + H * 0.16;
      for (let p = 0; p < 5; p++) {
        const ang = p / 5 * Math.PI * 2;
        leaf(ctx, bx + Math.cos(ang) * W * 0.028, by + Math.sin(ang) * W * 0.028, W * 0.026, ang, P.accent, 0.4);
      }
      leaf(ctx, bx, by, W * 0.014, 0, P.accent2, 0.6);
    } else if (kind === "foil") {
      const cx0 = rect.x + W * 0.82, cy0 = rect.y + H * 0.16;
      ctx.globalAlpha = 0.45;
      for (let r = W * 0.10; r < W * 0.42; r += W * 0.055) {
        ctx.strokeStyle = P.accent2; ctx.lineWidth = Math.max(1, W * 0.006);
        ctx.beginPath(); ctx.arc(cx0, cy0, r, Math.PI * 0.7, Math.PI * 1.7); ctx.stroke();
      }
      ctx.globalAlpha = 0.55; ctx.fillStyle = P.accent2;
      for (let i = 0; i < 14; i++) {
        const x = rect.x + ((i * 131) % W), y = rect.y + ((i * 89) % H);
        ctx.beginPath(); ctx.arc(x, y, W * 0.006, 0, Math.PI * 2); ctx.fill();
      }
    } else if (kind === "riso") {
      ctx.globalAlpha = 0.32;
      const step = W * 0.045;
      for (let y = rect.y + H * 0.55; y < rect.y + H; y += step) {
        for (let x = rect.x + W * 0.05; x < rect.x + W * 0.55; x += step) {
          ctx.fillStyle = P.accent; ctx.beginPath(); ctx.arc(x, y, W * 0.012, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = P.accent2; ctx.beginPath(); ctx.arc(x + step * 0.28, y + step * 0.28, W * 0.011, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.globalAlpha = 0.5; ctx.fillStyle = P.accent;
      ctx.beginPath(); ctx.arc(rect.x + W * 0.9, rect.y + H * 0.1, W * 0.13, 0, Math.PI * 2); ctx.fill();
    } else if (kind === "memory") {
      ctx.globalAlpha = 0.4; ctx.strokeStyle = P.accent2; ctx.lineWidth = Math.max(1, W * 0.003);
      const bx = rect.x + W * 0.5;
      ctx.beginPath(); ctx.moveTo(bx, rect.y + H * 0.06);
      ctx.quadraticCurveTo(bx + W * 0.2, rect.y + H * 0.3, bx, rect.y + H * 0.5); ctx.stroke();
      for (let l = 0; l < 6; l++) {
        const t = 0.1 + l * 0.07, lx = bx + Math.sin(l) * W * 0.06, ly = rect.y + H * (0.06 + t);
        leaf(ctx, lx, ly, W * 0.012, 0, P.accent, 0.32);
      }
    } else if (kind === "swiss") {
      ctx.globalAlpha = 0.35; ctx.fillStyle = P.accent;
      ctx.beginPath(); ctx.arc(rect.x + W * 0.86, rect.y + H * 0.12, W * 0.16, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.4; ctx.fillStyle = P.accent2;
      ctx.fillRect(rect.x + W * 0.08, rect.y + H * 0.9, W * 0.5, Math.max(2, H * 0.012));
    } else { /* ornament */
      const cx0 = rect.x + W * 0.86, cy0 = rect.y + H * 0.12;
      ctx.globalAlpha = 0.3;
      for (let r = W * 0.08; r < W * 0.3; r += W * 0.06) {
        ctx.strokeStyle = P.accent2; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(cx0, cy0, r, 0, Math.PI * 2); ctx.stroke();
      }
    }
    ctx.restore();
  }

  /* --- local AI asset (manifest-driven) + procedural fallback ------- */
  let artManifest = [];
  const artCache = {};
  function loadArtManifest() {
    try {
      if (typeof fetch !== "function") return;
      fetch("assets/art/manifest.json", { cache: "no-store" })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (m) {
          if (!m || !m.assets || !m.assets.length) return;
          artManifest = m.assets;
          artManifest.forEach(loadArtImage);
          buildArtAssetOptions();
          renderPreview(); renderSheetIfVisible();
        })
        .catch(function () { /* offline / missing -> procedural fallback */ });
    } catch (e) { /* ignore */ }
  }
  function loadArtImage(as) {
    if (!as || !as.src) return;
    try {
      const img = new Image();
      img.onload = function () { img.__ready = true; renderPreview(); renderSheetIfVisible(); };
      img.onerror = function () { /* keep procedural fallback for this asset */ };
      img.src = (as.base || "") + as.src;
      artCache[as.id] = img;
    } catch (e) { /* ignore */ }
  }
  function autoAssetId(cfg) {
    for (let i = 0; i < artManifest.length; i++) { const a = artManifest[i]; if (a.styles && a.styles.indexOf(cfg.style) !== -1) return a.id; }
    for (let i = 0; i < artManifest.length; i++) { const a = artManifest[i]; if (a.tags && a.tags.indexOf(state.occasion) !== -1) return a.id; }
    return null;
  }
  function resolveArtImage(cfg) {
    const a = cfg.art;
    if (!a || !a.enabled || a.asset === "none") return null;
    let id = a.asset;
    if (id === "auto") id = autoAssetId(cfg);
    const img = id && artCache[id];
    return (img && img.__ready) ? img : null;
  }

  /* layers painted behind the typography, on every panel */
  function applyArtLayers(ctx, panel, cfg, P) {
    const a = cfg.art;
    if (!a || !a.enabled) return;
    if (a.tint > 0) {
      ctx.save(); ctx.globalAlpha = Math.min(0.6, a.tint * 0.6); ctx.fillStyle = P.soft;
      ctx.fillRect(panel.x, panel.y, panel.w, panel.h); ctx.restore();
    }
    if (a.asset !== "none") {
      const img = resolveArtImage(cfg);
      if (img) {
        ctx.save(); ctx.globalAlpha = 0.5;
        const iw = img.width || panel.w, ih = img.height || panel.h;
        const s = Math.max(panel.w / iw, panel.h / ih);
        const w = iw * s, h = ih * s;
        try { ctx.drawImage(img, panel.x + (panel.w - w) / 2, panel.y + (panel.h - h) / 2, w, h); } catch (e) {}
        ctx.restore();
      } else {
        drawProceduralArt(ctx, panel, P, artSeedFor(cfg));
      }
    }
    const kind = textureFor(cfg);
    if (kind && kind !== "none") paperTexture(ctx, panel, kind, a.textureOpacity);
  }

  /* accent painted on top of the composition */
  function drawAccentLayer(ctx, content, cfg, P) {
    const a = cfg.art;
    if (!a || !a.enabled || !a.accent || a.accent === "none") return;
    const u = Math.min(content.w, content.h);
    if (a.accent === "frame") {
      ctx.save(); ctx.globalAlpha = 0.7; ctx.strokeStyle = P.accent; ctx.lineWidth = Math.max(1, u * 0.006);
      const off = u * 0.05; ctx.strokeRect(content.x + off, content.y + off, content.w - off * 2, content.h - off * 2); ctx.restore();
    } else if (a.accent === "corner") {
      ctx.save(); ctx.globalAlpha = 0.85; ctx.strokeStyle = P.accent; ctx.lineWidth = Math.max(1, u * 0.006);
      const s = u * 0.13, m = u * 0.06, x = content.x + content.w - m, y = content.y + m;
      ctx.beginPath(); ctx.moveTo(x - s, y); ctx.lineTo(x, y); ctx.lineTo(x, y + s); ctx.stroke();
      ctx.fillStyle = P.accent; ctx.beginPath(); ctx.arc(x - s * 0.35, y + s * 0.35, u * 0.012, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (a.accent === "badge") {
      ctx.save();
      const r = u * 0.11, bx = content.x + content.w - r - u * 0.05, by = content.y + content.h - r - u * 0.05;
      ctx.globalAlpha = 0.92; ctx.fillStyle = P.accent;
      ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.95; ctx.fillStyle = P.bg;
      ctx.font = "600 " + (r * 1.1) + "px " + FONT.display;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      const ch = String((cfg.texts && cfg.texts.sender) || "P").trim().charAt(0).toUpperCase() || "P";
      ctx.fillText(ch, bx, by + r * 0.06);
      ctx.restore();
    }
  }

  /* ------------------------------------------------------------------
     7. Face painters
     ------------------------------------------------------------------ */
  function paintFace(ctx, content, panel, face, cfg) {
    const P = effPalette(cfg);
    const t = cfg.texts;

    ctx.fillStyle = P.bg;
    ctx.fillRect(panel.x, panel.y, panel.w, panel.h);

    /* modular artwork layers (tint + asset/fallback + texture) */
    applyArtLayers(ctx, panel, cfg, P);

    /* safe internal padding: copy never touches the panel edges */
    const pad = Math.round(Math.min(content.w, content.h) * 0.05);
    const r = { x: content.x + pad, y: content.y + pad, w: content.w - pad * 2, h: content.h - pad * 2 };
    const u = Math.min(r.w / 5, r.h / 7);   /* aspect-safe proportional unit */
    const cx = r.x + r.w / 2;
    const m = r.w * 0.09;                    /* inner margin */

    if (face === "blank") { divider(ctx, cx, r.y + r.h * 0.5, u * 1.4, P.accent2); drawAccentLayer(ctx, r, cfg, P); return; }

    switch (cfg.style) {
      case "minimal": styleMinimal(ctx, r, face, cfg, P, t, u, cx, m); break;
      case "botanical": styleBotanical(ctx, r, face, cfg, P, t, u, cx, m); break;
      case "goldfoil": styleGoldFoil(ctx, r, face, cfg, P, t, u, cx, m); break;
      case "swiss": styleSwiss(ctx, r, face, cfg, P, t, u, cx, m); break;
      case "riso": styleRiso(ctx, r, face, cfg, P, t, u, cx, m); break;
      case "linen": styleLinen(ctx, r, face, cfg, P, t, u, cx, m); break;
    }

    if (face === "back" && !cfg.unlocked) {
      const mark = (T[cfg.lang] && T[cfg.lang].markBack) || "PaperPulse · free preview";
      const y = r.y + r.h - u * 0.3;
      const spacing = u * 0.02;   /* keep tracking small so long localizations still fit */
      /* fit WITH the letter-spacing included so the drawn width never exceeds maxW */
      const size = fitLineSize(ctx, mark, { size: u * 0.15, min: u * 0.075, family: FONT.ui, weight: 600, spacing: spacing, maxW: r.w - m * 2 });
      ctx.save();
      ctx.globalAlpha = 0.6;
      drawLine(ctx, mark, cx, y, { size: size, family: FONT.ui, weight: 600, color: P.muted, spacing: spacing });
      ctx.restore();
    }

    drawAccentLayer(ctx, r, cfg, P);
  }

  /* shared inside-layout builder: top group, flexible message, bottom group */
  function insideLayout(ctx, r, face, P, t, u, cx, m, opts) {
    const maxW = opts.maxW;
    const bottomReserve = opts.bottomReserve || 0;
    const areaTop = r.y + opts.padTop;
    const areaBottom = r.y + r.h - bottomReserve;

    /* top group */
    const topParts = opts.top(ctx, P, t, maxW, cx);
    const topEnd = arrange({ x: r.x, y: areaTop, w: r.w, h: 0 }, topParts, { gap: opts.gapTop, align: "top" });

    /* bottom group (measured, bottom-anchored) */
    const gapB = opts.gapBottom;
    const bottomParts = opts.bottom(ctx, P, t, maxW, cx);
    const bottomH = partsHeight(bottomParts, gapB);
    const bottomTop = areaBottom - bottomH;

    /* flexible message in the remaining space (auto-fit => never overlapping) */
    const reserve = u * 0.34;
    let msgMaxH = bottomTop - topEnd - reserve;
    if (msgMaxH < 0) msgMaxH = 0;
    const msg = mkPara(ctx, t.message, opts.message(ctx, P, maxW, cx), msgMaxH);
    msg.draw(topEnd + reserve * 0.5);

    arrange({ x: r.x, y: r.y, w: r.w, h: areaBottom - r.y }, bottomParts, { gap: gapB, align: "bottom" });
  }

  /* ---- 1. Minimal Editorial ---- */
  function styleMinimal(ctx, r, face, cfg, P, t, u, cx, m) {
    const maxW = r.w - m * 2;
    if (face === "front") {
      arrange({ x: r.x, y: r.y + r.h * 0.14, w: r.w, h: r.h * 0.72 }, [
        mkLine(ctx, t.kicker.toUpperCase(), { x: cx, size: u * 0.22, family: FONT.sans, weight: 600, color: P.accent, spacing: u * 0.13, maxW: maxW }),
        mkRule(ctx, u * 1.1, P.accent, { cx: cx, lw: Math.max(1, u * 0.02), h: u * 0.24 }),
        mkCoverTitle(ctx, t.headline, { x: cx, size: u * 0.86, family: FONT.display, weight: 600, color: P.ink, align: "center", maxW: maxW, lh: 1.08, maxLines: 2 }, r.h * 0.34),
        mkRule(ctx, u * 0.7, P.accent, { cx: cx, lw: Math.max(1, u * 0.018), h: u * 0.24 }),
        mkLine(ctx, t.recipient, { x: cx, size: u * 0.34, family: FONT.serif, italic: true, color: P.ink, maxW: maxW })
      ], { gap: u * 0.22, align: "center" });
    } else if (face === "inside") {
      insideLayout(ctx, r, face, P, t, u, cx, m, {
        maxW: maxW, padTop: r.h * 0.14, bottomReserve: r.h * 0.17, gapTop: u * 0.14, gapBottom: u * 0.12,
        top: function (c, P, t) {
          return [
            mkLine(c, t.recipient + ",", { x: r.x + m, size: u * 0.4, family: FONT.serif, weight: 600, color: P.ink, align: "left", maxW: maxW }),
            mkRule(c, r.w - m * 2, P.accent, { cx: r.x + m + (r.w - m * 2) / 2, lw: 1, h: u * 0.2 })
          ];
        },
        message: function (c, P) { return { x: r.x + m, size: u * 0.30, family: FONT.serif, color: P.ink, align: "left", maxW: maxW, lh: 1.55, maxLines: 8 }; },
        bottom: function (c, P, t) {
          const parts = [
            mkRule(c, u * 1.0, P.accent, { cx: r.x + m + (u * 1.0) / 2, lw: 1, h: u * 0.2 }),
            mkLine(c, t.closing + ",", { x: r.x + m, size: u * 0.27, family: FONT.serif, italic: true, color: P.accent, align: "left", maxW: maxW }),
            mkLine(c, t.sender, { x: r.x + m, size: u * 0.32, family: FONT.serif, weight: 600, color: P.ink, align: "left", maxW: maxW })
          ];
          if (t.date) parts.push(mkLine(c, t.date, { x: r.x + m, size: u * 0.20, family: FONT.ui, color: P.muted, align: "left", maxW: maxW }));
          if (t.gift) parts.push(mkLine(c, t.gift, { x: cx, size: u * 0.21, family: FONT.serif, italic: true, color: P.muted, maxW: maxW }));
          return parts;
        }
      });
    } else {
      arrange({ x: r.x, y: r.y + r.h * 0.24, w: r.w, h: r.h * 0.5 }, [
        mkLine(ctx, t.kicker.toUpperCase(), { x: cx, size: u * 0.22, family: FONT.sans, weight: 600, color: P.accent, spacing: u * 0.12, maxW: maxW }),
        mkRule(ctx, u * 1.0, P.accent2, { cx: cx, lw: 1, h: u * 0.24 }),
        mkLine(ctx, t.sender, { x: cx, size: u * 0.36, family: FONT.serif, weight: 600, color: P.ink, maxW: maxW })
      ].concat(t.date ? [mkLine(ctx, t.date, { x: cx, size: u * 0.20, family: FONT.ui, color: P.muted, maxW: maxW })] : []), { gap: u * 0.24, align: "center" });
    }
  }

  /* ---- 2. Botanical Watercolor ---- */
  function styleBotanical(ctx, r, face, cfg, P, t, u, cx, m) {
    const maxW = r.w - m * 2.2;
    function sprig(x, y, s, flip) {
      ctx.save();
      ctx.globalAlpha = 0.5; ctx.strokeStyle = P.accent2; ctx.lineWidth = Math.max(1, s * 0.06);
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + (flip ? -s : s) * 0.6, y - s * 0.9, x + (flip ? -s : s) * 0.4, y - s * 1.9);
      ctx.stroke();
      for (let l = 0; l < 4; l++) {
        const tt = 0.25 + l * 0.2;
        const lx = x + (flip ? -s : s) * 0.45 * tt, ly = y - s * 1.9 * tt;
        leaf(ctx, lx, ly, s * 0.16, 0, P.accent2, 0.4);
        leaf(ctx, lx, ly, s * 0.1, 0, P.accent, 0.35);
      }
      ctx.restore();
    }
    if (face === "front") {
      sprig(r.x + m * 1.1, r.y + r.h * 0.92, u * 0.5, false);
      sprig(r.x + r.w - m * 1.1, r.y + r.h * 0.92, u * 0.5, true);
      arrange({ x: r.x, y: r.y + r.h * 0.2, w: r.w, h: r.h * 0.6 }, [
        mkLine(ctx, t.kicker.toUpperCase(), { x: cx, size: u * 0.2, family: FONT.sans, weight: 600, color: P.accent, spacing: u * 0.15, maxW: maxW }),
        mkCoverTitle(ctx, t.headline, { x: cx, size: u * 0.82, family: FONT.serif, weight: 600, color: P.ink, align: "center", maxW: maxW, lh: 1.08, maxLines: 2 }, r.h * 0.34),
        mkDivider(ctx, u * 1.3, P.accent, { cx: cx, h: u * 0.28 }),
        mkLine(ctx, t.recipient, { x: cx, size: u * 0.32, family: FONT.serif, italic: true, color: P.ink, maxW: maxW })
      ], { gap: u * 0.24, align: "center" });
    } else if (face === "inside") {
      insideLayout(ctx, r, face, P, t, u, cx, m, {
        maxW: maxW, padTop: r.h * 0.15, bottomReserve: r.h * 0.18, gapTop: u * 0.16, gapBottom: u * 0.11,
        top: function (c, P, t) { return [mkLine(c, t.recipient + ",", { x: cx, size: u * 0.38, family: FONT.serif, weight: 600, color: P.ink, maxW: maxW })]; },
        message: function (c, P) { return { x: cx, size: u * 0.29, family: FONT.serif, color: P.ink, align: "center", maxW: maxW, lh: 1.65, maxLines: 8 }; },
        bottom: function (c, P, t) {
          const parts = [
            mkDivider(c, u * 1.1, P.accent2, { cx: cx, h: u * 0.28 }),
            mkLine(c, t.closing, { x: cx, size: u * 0.27, family: FONT.serif, italic: true, color: P.accent, maxW: maxW }),
            mkLine(c, t.sender, { x: cx, size: u * 0.3, family: FONT.serif, weight: 600, color: P.ink, maxW: maxW })
          ];
          if (t.date) parts.push(mkLine(c, t.date, { x: cx, size: u * 0.19, family: FONT.ui, color: P.muted, maxW: maxW }));
          if (t.gift) parts.push(mkLine(c, t.gift, { x: cx, size: u * 0.2, family: FONT.serif, italic: true, color: P.muted, maxW: maxW }));
          return parts;
        }
      });
    } else {
      arrange({ x: r.x, y: r.y + r.h * 0.28, w: r.w, h: r.h * 0.44 }, [
        mkDivider(ctx, u * 1.2, P.accent, { cx: cx, h: u * 0.28 }),
        mkLine(ctx, t.sender, { x: cx, size: u * 0.34, family: FONT.serif, weight: 600, color: P.ink, maxW: maxW }),
        mkLine(ctx, t.kicker.toUpperCase(), { x: cx, size: u * 0.19, family: FONT.sans, color: P.muted, spacing: u * 0.14, maxW: maxW })
      ].concat(t.date ? [mkLine(ctx, t.date, { x: cx, size: u * 0.19, family: FONT.ui, color: P.muted, maxW: maxW })] : []), { gap: u * 0.24, align: "center" });
    }
  }

  /* ---- 3. Gold Foil Accent ---- */
  function styleGoldFoil(ctx, r, face, cfg, P, t, u, cx, m) {
    const maxW = r.w - m * 2.2;
    ctx.save();
    ctx.globalAlpha = 0.8; ctx.strokeStyle = P.accent; ctx.lineWidth = Math.max(1, u * 0.018);
    const o = m * 0.55;
    ctx.strokeRect(r.x + o, r.y + o, r.w - o * 2, r.h - o * 2);
    ctx.globalAlpha = 0.45; ctx.strokeStyle = P.accent2; ctx.lineWidth = 1;
    const o2 = o + u * 0.16;
    ctx.strokeRect(r.x + o2, r.y + o2, r.w - o2 * 2, r.h - o2 * 2);
    ctx.restore();
    if (face === "front") {
      arrange({ x: r.x, y: r.y + r.h * 0.22, w: r.w, h: r.h * 0.56 }, [
        mkLine(ctx, t.kicker.toUpperCase(), { x: cx, size: u * 0.21, family: FONT.sans, weight: 500, color: P.accent, spacing: u * 0.2, maxW: maxW }),
        mkCoverTitle(ctx, t.headline, { x: cx, size: u * 0.9, family: FONT.display, weight: 600, color: P.ink, align: "center", maxW: maxW, lh: 1.06, maxLines: 2 }, r.h * 0.32),
        mkRule(ctx, u * 1.4, P.accent, { cx: cx, lw: Math.max(1, u * 0.018), h: u * 0.26 }),
        mkLine(ctx, t.recipient, { x: cx, size: u * 0.3, family: FONT.serif, italic: true, color: P.ink, maxW: maxW })
      ], { gap: u * 0.22, align: "center" });
    } else if (face === "inside") {
      insideLayout(ctx, r, face, P, t, u, cx, m, {
        maxW: maxW, padTop: r.h * 0.15, bottomReserve: r.h * 0.18, gapTop: u * 0.18, gapBottom: u * 0.12,
        top: function (c, P, t) {
          return [
            mkLine(c, t.recipient + ",", { x: cx, size: u * 0.4, family: FONT.display, weight: 600, color: P.ink, maxW: maxW }),
            mkRule(c, u * 0.9, P.accent, { cx: cx, lw: 1, h: u * 0.2 })
          ];
        },
        message: function (c, P) { return { x: cx, size: u * 0.29, family: FONT.serif, color: P.ink, align: "center", maxW: maxW, lh: 1.62, maxLines: 8 }; },
        bottom: function (c, P, t) {
          const parts = [
            mkLine(c, t.closing, { x: cx, size: u * 0.28, family: FONT.display, italic: true, color: P.accent, maxW: maxW }),
            mkLine(c, t.sender, { x: cx, size: u * 0.3, family: FONT.serif, weight: 600, color: P.ink, maxW: maxW })
          ];
          if (t.date) parts.push(mkLine(c, t.date, { x: cx, size: u * 0.19, family: FONT.ui, color: P.muted, maxW: maxW }));
          if (t.gift) parts.push(mkLine(c, t.gift, { x: cx, size: u * 0.2, family: FONT.serif, italic: true, color: P.muted, maxW: maxW }));
          return parts;
        }
      });
    } else {
      arrange({ x: r.x, y: r.y + r.h * 0.3, w: r.w, h: r.h * 0.4 }, [
        mkRule(ctx, u * 1.2, P.accent, { cx: cx, lw: Math.max(1, u * 0.014), h: u * 0.24 }),
        mkLine(ctx, t.sender, { x: cx, size: u * 0.34, family: FONT.display, weight: 600, color: P.ink, maxW: maxW }),
        mkLine(ctx, t.kicker.toUpperCase(), { x: cx, size: u * 0.19, family: FONT.sans, color: P.muted, spacing: u * 0.16, maxW: maxW })
      ].concat(t.date ? [mkLine(ctx, t.date, { x: cx, size: u * 0.19, family: FONT.ui, color: P.muted, maxW: maxW })] : []), { gap: u * 0.24, align: "center" });
    }
  }

  /* ---- 4. Modern Swiss ---- */
  function styleSwiss(ctx, r, face, cfg, P, t, u, cx, m) {
    const maxW = r.w - m * 2;
    ctx.save(); ctx.fillStyle = P.accent; ctx.globalAlpha = 0.9;
    ctx.fillRect(r.x, r.y, Math.max(2, u * 0.14), r.h); ctx.restore();
    if (face === "front") {
      arrange({ x: r.x, y: r.y + r.h * 0.14, w: r.w, h: r.h * 0.72 }, [
        mkLine(ctx, t.kicker.toUpperCase(), { x: r.x + m, size: u * 0.22, family: FONT.sans, weight: 800, color: P.accent, align: "left", spacing: u * 0.12, maxW: maxW }),
        mkCoverTitle(ctx, t.headline, { x: r.x + m, size: u * 0.8, family: FONT.sans, weight: 800, color: P.ink, align: "left", maxW: maxW, lh: 1.02, maxLines: 2 }, r.h * 0.36),
        mkRule(ctx, r.w - m * 2, P.ink, { cx: r.x + m + (r.w - m * 2) / 2, lw: Math.max(1, u * 0.02), h: u * 0.22 }),
        mkLine(ctx, t.recipient, { x: r.x + m, size: u * 0.3, family: FONT.sans, weight: 600, color: P.ink, align: "left", maxW: maxW })
      ], { gap: u * 0.26, align: "center" });
    } else if (face === "inside") {
      insideLayout(ctx, r, face, P, t, u, cx, m, {
        maxW: maxW, padTop: r.h * 0.14, bottomReserve: r.h * 0.17, gapTop: u * 0.18, gapBottom: u * 0.12,
        top: function (c, P, t) { return [mkLine(c, t.recipient + ",", { x: r.x + m, size: u * 0.42, family: FONT.sans, weight: 800, color: P.ink, align: "left", maxW: maxW })]; },
        message: function (c, P) { return { x: r.x + m, size: u * 0.29, family: FONT.sans, color: P.ink, align: "left", maxW: maxW, lh: 1.6, maxLines: 8 }; },
        bottom: function (c, P, t) {
          const parts = [
            mkRule(c, u * 0.9, P.accent, { cx: r.x + m + u * 0.45, lw: Math.max(1, u * 0.016), h: u * 0.2 }),
            mkLine(c, t.closing + ",", { x: r.x + m, size: u * 0.26, family: FONT.sans, color: P.muted, align: "left", maxW: maxW }),
            mkLine(c, t.sender, { x: r.x + m, size: u * 0.32, family: FONT.sans, weight: 800, color: P.accent, align: "left", maxW: maxW })
          ];
          if (t.date) parts.push(mkLine(c, t.date, { x: r.x + m, size: u * 0.2, family: FONT.ui, color: P.muted, align: "left", maxW: maxW }));
          if (t.gift) parts.push(mkLine(c, t.gift, { x: r.x + m, size: u * 0.21, family: FONT.sans, color: P.muted, align: "left", maxW: maxW }));
          return parts;
        }
      });
    } else {
      arrange({ x: r.x, y: r.y + r.h * 0.32, w: r.w, h: r.h * 0.38 }, [
        mkLine(ctx, t.kicker.toUpperCase(), { x: r.x + m, size: u * 0.22, family: FONT.sans, weight: 800, color: P.accent, align: "left", spacing: u * 0.12, maxW: maxW }),
        mkLine(ctx, t.sender, { x: r.x + m, size: u * 0.34, family: FONT.sans, weight: 800, color: P.ink, align: "left", maxW: maxW })
      ].concat(t.date ? [mkLine(ctx, t.date, { x: r.x + m, size: u * 0.2, family: FONT.ui, color: P.muted, align: "left", maxW: maxW })] : []), { gap: u * 0.24, align: "center" });
    }
  }

  /* ---- 5. Linen Minimal (sympathy) ---- */
  function styleLinen(ctx, r, face, cfg, P, t, u, cx, m) {
    const maxW = r.w - m * 2.4;
    ctx.save(); ctx.strokeStyle = P.accent2; ctx.globalAlpha = 0.5; ctx.lineWidth = 1;
    ctx.strokeRect(r.x + m * 0.6, r.y + m * 0.6, r.w - m * 1.2, r.h - m * 1.2); ctx.restore();
    if (face === "front") {
      arrange({ x: r.x, y: r.y + r.h * 0.26, w: r.w, h: r.h * 0.5 }, [
        mkLine(ctx, t.kicker.toUpperCase(), { x: cx, size: u * 0.19, family: FONT.sans, color: P.muted, spacing: u * 0.18, maxW: maxW }),
        mkCoverTitle(ctx, t.headline, { x: cx, size: u * 0.60, family: FONT.display, color: P.ink, align: "center", maxW: maxW, lh: 1.16, maxLines: 2 }, r.h * 0.30),
        mkLine(ctx, t.recipient, { x: cx, size: u * 0.26, family: FONT.sans, color: P.accent, spacing: u * 0.06, maxW: maxW })
      ], { gap: u * 0.28, align: "center" });
    } else if (face === "inside") {
      insideLayout(ctx, r, face, P, t, u, cx, m, {
        maxW: maxW, padTop: r.h * 0.16, bottomReserve: r.h * 0.18, gapTop: u * 0.18, gapBottom: u * 0.11,
        top: function (c, P, t) { return [mkLine(c, t.recipient, { x: cx, size: u * 0.30, family: FONT.serif, color: P.ink, maxW: maxW })]; },
        message: function (c, P) { return { x: cx, size: u * 0.27, family: FONT.serif, color: P.ink, align: "center", maxW: maxW, lh: 1.7, maxLines: 8 }; },
        bottom: function (c, P, t) {
          const parts = [
            mkLine(c, t.closing, { x: cx, size: u * 0.24, family: FONT.sans, color: P.muted, spacing: u * 0.04, maxW: maxW }),
            mkLine(c, t.sender, { x: cx, size: u * 0.28, family: FONT.serif, weight: 600, color: P.ink, maxW: maxW })
          ];
          if (t.date) parts.push(mkLine(c, t.date, { x: cx, size: u * 0.18, family: FONT.sans, color: P.muted, spacing: u * 0.04, maxW: maxW }));
          if (t.gift) parts.push(mkLine(c, t.gift, { x: cx, size: u * 0.19, family: FONT.sans, color: P.muted, maxW: maxW }));
          return parts;
        }
      });
    } else {
      arrange({ x: r.x, y: r.y + r.h * 0.32, w: r.w, h: r.h * 0.36 }, [
        mkLine(ctx, t.kicker.toUpperCase(), { x: cx, size: u * 0.19, family: FONT.sans, color: P.muted, spacing: u * 0.16, maxW: maxW }),
        mkLine(ctx, t.sender, { x: cx, size: u * 0.27, family: FONT.serif, color: P.ink, maxW: maxW })
      ].concat(t.date ? [mkLine(ctx, t.date, { x: cx, size: u * 0.18, family: FONT.sans, color: P.muted, maxW: maxW })] : []), { gap: u * 0.24, align: "center" });
    }
  }

  /* ---- 6. Retro Risograph ---- */
  function styleRiso(ctx, r, face, cfg, P, t, u, cx, m) {
    const maxW = r.w - m * 2.2;
    function dots(x0, y0, cols, rows, step, color, alpha) {
      ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = color;
      for (let a = 0; a < cols; a++) for (let b = 0; b < rows; b++) {
        ctx.beginPath(); ctx.arc(x0 + a * step, y0 + b * step, step * 0.26, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    function blocks() {
      ctx.save();
      ctx.globalAlpha = 0.16; ctx.fillStyle = P.accent;
      ctx.fillRect(r.x, r.y, r.w * 0.55, r.h);
      ctx.globalAlpha = 0.16; ctx.fillStyle = P.accent2;
      ctx.fillRect(r.x + r.w * 0.45, r.y, r.w * 0.55, r.h * 0.5);
      ctx.restore();
      dots(r.x + r.w * 0.06, r.y + r.h * 0.82, 7, 3, u * 0.16, P.accent, 0.35);
    }
    if (face === "front") {
      blocks();
      arrange({ x: r.x, y: r.y + r.h * 0.2, w: r.w, h: r.h * 0.62 }, [
        mkLine(ctx, t.kicker.toUpperCase(), { x: cx, size: u * 0.22, family: FONT.sans, weight: 800, color: P.accent, spacing: u * 0.14, maxW: maxW }),
        mkCoverTitle(ctx, t.headline, { x: cx, size: u * 0.84, family: FONT.sans, weight: 800, color: P.ink, align: "center", maxW: maxW, lh: 1.02, maxLines: 2 }, r.h * 0.36),
        mkLine(ctx, t.recipient, { x: cx, size: u * 0.32, family: FONT.sans, weight: 600, color: P.ink, maxW: maxW })
      ], { gap: u * 0.26, align: "center" });
    } else if (face === "inside") {
      dots(r.x + r.w * 0.05, r.y + r.h * 0.9, 6, 2, u * 0.14, P.accent, 0.28);
      insideLayout(ctx, r, face, P, t, u, cx, m, {
        maxW: maxW, padTop: r.h * 0.15, bottomReserve: r.h * 0.18, gapTop: u * 0.18, gapBottom: u * 0.12,
        top: function (c, P, t) { return [mkLine(c, t.recipient + ",", { x: cx, size: u * 0.4, family: FONT.sans, weight: 800, color: P.ink, maxW: maxW })]; },
        message: function (c, P) { return { x: cx, size: u * 0.29, family: FONT.sans, color: P.ink, align: "center", maxW: maxW, lh: 1.6, maxLines: 8 }; },
        bottom: function (c, P, t) {
          const parts = [
            mkLine(c, t.closing, { x: cx, size: u * 0.28, family: FONT.sans, weight: 700, color: P.accent, maxW: maxW }),
            mkLine(c, t.sender, { x: cx, size: u * 0.3, family: FONT.sans, weight: 800, color: P.ink, maxW: maxW })
          ];
          if (t.date) parts.push(mkLine(c, t.date, { x: cx, size: u * 0.19, family: FONT.ui, color: P.muted, maxW: maxW }));
          if (t.gift) parts.push(mkLine(c, t.gift, { x: cx, size: u * 0.2, family: FONT.sans, color: P.muted, maxW: maxW }));
          return parts;
        }
      });
    } else {
      dots(r.x + r.w - r.w * 0.2, r.y + r.h * 0.82, 5, 3, u * 0.14, P.accent2, 0.28);
      arrange({ x: r.x, y: r.y + r.h * 0.3, w: r.w, h: r.h * 0.4 }, [
        mkLine(ctx, t.kicker.toUpperCase(), { x: cx, size: u * 0.22, family: FONT.sans, weight: 800, color: P.accent, spacing: u * 0.12, maxW: maxW }),
        mkLine(ctx, t.sender, { x: cx, size: u * 0.34, family: FONT.sans, weight: 800, color: P.ink, maxW: maxW })
      ].concat(t.date ? [mkLine(ctx, t.date, { x: cx, size: u * 0.19, family: FONT.ui, color: P.muted, maxW: maxW })] : []), { gap: u * 0.24, align: "center" });
    }
  }

  /* ------------------------------------------------------------------
     8. Current config from state
     ------------------------------------------------------------------ */
  function currentCfg() {
    const occ = OCCASIONS[state.occasion];
    const L = state.lang;
    return {
      palette: occ.palette,
      style: state.preset,
      art: state.art,
      unlocked: unlocked,
      lang: L,
      texts: {
        kicker: occ.name[L],
        headline: occ.headline[L],
        closing: occ.closing[L],
        recipient: (state.recipient || "").trim() || SAMPLES[L].name,
        sender: (state.sender || "").trim() || SAMPLES[L].sender,
        message: (state.message || "").trim(),
        date: (state.date || "").trim(),
        gift: (state.gift || "").trim()
      }
    };
  }

  /* ------------------------------------------------------------------
     9. Preview stage controller
     ------------------------------------------------------------------ */
  const cv = {
    front: document.getElementById("cvFront"),
    inside: document.getElementById("cvInside"),
    back: document.getElementById("cvBack")
  };
  const cvSheet = document.getElementById("cvSheet");

  let rafPending = false;
  function renderPreview() {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(function () {
      rafPending = false;
      const cfg = currentCfg();
      ["front", "inside", "back"].forEach(function (face) {
        const c = cv[face];
        const ctx = c.getContext("2d");
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, c.width, c.height);
        const rect = { x: 0, y: 0, w: c.width, h: c.height };
        paintFace(ctx, rect, rect, face, cfg);
      });
      if (state.view === "sheet") renderSheet(cfg);
    });
  }

  function renderSheet(cfg) {
    const c = cvSheet, ctx = c.getContext("2d");
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, c.width, c.height);
    const halfW = c.width / 2;
    const left = { x: 0, y: 0, w: halfW, h: c.height };
    const right = { x: halfW, y: 0, w: halfW, h: c.height };
    paintFace(ctx, left, left, "back", cfg);
    paintFace(ctx, right, right, "front", cfg);
    /* fold guide */
    ctx.save();
    ctx.setLineDash([10, 10]); ctx.strokeStyle = "rgba(60,55,45,.5)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(halfW, 0); ctx.lineTo(halfW, c.height); ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = "rgba(60,55,45,.5)"; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(halfW - 9, 3); ctx.lineTo(halfW + 9, 3);
    ctx.moveTo(halfW - 9, c.height - 3); ctx.lineTo(halfW + 9, c.height - 3);
    ctx.stroke();
    /* outer trim hairline */
    ctx.strokeStyle = "rgba(60,55,45,.18)"; ctx.lineWidth = 1;
    ctx.strokeRect(1, 1, c.width - 2, c.height - 2);
    ctx.restore();
  }

  function applyView() {
    const board = $("board");
    board.dataset.view = state.view;
    if (state.view === "sheet") renderSheet(currentCfg());
    applyZoom();
  }
  function applyZoom() {
    const board = $("board");
    const vp = $("viewport").clientWidth || 900;
    const gap = 26;
    const n = state.view === "all" ? 3 : 1;
    let w;
    if (state.view === "sheet") {
      const avail = Math.max(320, vp - 60);
      w = state.zoom === "fit" ? avail : Math.min(avail, 900) * (state.zoom === "0.75" ? 0.75 : 1);
    } else {
      const fitW = Math.max(220, Math.floor((vp - 60 - gap * (n - 1)) / n));
      if (state.zoom === "fit") w = fitW;
      else {
        const base = Math.min(500, fitW);
        w = Math.round(base * (state.zoom === "0.75" ? 0.75 : 1));
      }
    }
    board.style.setProperty("--plate-w", Math.round(w) + "px");
  }
  window.addEventListener("resize", function () { applyZoom(); renderPreview(); });

  /* ------------------------------------------------------------------
     10. UI wiring
     ------------------------------------------------------------------ */
  const $ = function (id) { return document.getElementById(id); };

  function toast(msg) {
    const el = $("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.classList.remove("show"); }, 2200);
  }

  function applyI18n() {
    const t = T[state.lang];
    document.documentElement.lang = state.lang;
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      const key = el.getAttribute("data-i18n");
      if (t[key] != null) el.textContent = t[key];
    });
    $("heroTitle").textContent = t.heroTitle;
    $("heroTagline").textContent = t.heroTagline;
    /* dynamic lang attributes on card containers (hyphenation / spellcheck) */
    $("board").setAttribute("lang", state.lang);
    document.querySelectorAll(".plate").forEach(function (p) { p.setAttribute("lang", state.lang); });
    $("fMessage").setAttribute("lang", state.lang);
    $("sheetCaption").textContent = t.sheetOutside;
    buildFaq();
    applyPlaceholders();
    updateMsgCount();
  }
  function applyPlaceholders() {
    const s = SAMPLES[state.lang];
    $("fRecipient").placeholder = s.name;
    $("fSender").placeholder = s.sender;
    $("fMessage").placeholder = OCCASIONS[state.occasion].greetings[state.lang][0];
  }
  function updateMsgCount() {
    const n = (state.message || "").length;
    $("msgCount").textContent = n ? n + " " + T[state.lang].charUnit : "";
  }
  function buildFaq() {
    const grid = $("faqGrid");
    grid.innerHTML = "";
    T[state.lang].faq.forEach(function (pair) {
      const d = document.createElement("div");
      d.className = "qa";
      const b = document.createElement("b"); b.textContent = pair[0];
      const p = document.createElement("p"); p.textContent = pair[1];
      d.appendChild(b); d.appendChild(p); grid.appendChild(d);
    });
  }

  function buildOccasionSeg() {
    const seg = $("occSeg");
    seg.innerHTML = "";
    Object.keys(OCCASIONS).forEach(function (key) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "opt" + (key === state.occasion ? " on" : "");
      b.textContent = OCCASIONS[key].name[state.lang];
      b.onclick = function () { setOccasion(key); };
      seg.appendChild(b);
    });
  }
  function buildStyleSeg() {
    const seg = $("styleSeg");
    seg.innerHTML = "";
    const occ = state.occasion;
    const override = state.sympathyOverride === true;
    STYLE_KEYS.forEach(function (key) {
      const allowed = styleAllowed(occ, key, override);
      const b = document.createElement("button");
      b.type = "button";
      b.className = "opt" + (key === state.preset ? " on" : "") + (allowed ? "" : " locked");
      b.textContent = STYLE_NAMES[key][state.lang];
      if (allowed) {
        b.onclick = function () { state.preset = key; refresh(); saveDraft(); };
      } else {
        b.setAttribute("aria-disabled", "true");
        b.onclick = function () { toast(T[state.lang].sympathyLockedToast); };
      }
      seg.appendChild(b);
    });
    buildSympathyGuard();
  }
  /* guard note + explicit opt-in, shown only for the sympathy occasion */
  function buildSympathyGuard() {
    const box = $("sympathyGuard");
    if (!box) return;
    box.hidden = state.occasion !== GUARDED_OCCASION;
    const cb = $("sympathyOverride");
    if (cb) cb.checked = state.sympathyOverride === true;
  }
  function buildArtAssetOptions() {
    const sel = $("artAsset");
    if (!sel) return;
    const cur = state.art.asset;
    sel.innerHTML = "";
    const oAuto = document.createElement("option");
    oAuto.value = "auto"; oAuto.textContent = T[state.lang].artAssetAuto; sel.appendChild(oAuto);
    artManifest.forEach(function (a) {
      const o = document.createElement("option");
      o.value = a.id;
      o.textContent = (a.label && (a.label[state.lang] || a.label.en)) || a.id;
      sel.appendChild(o);
    });
    const oNone = document.createElement("option");
    oNone.value = "none"; oNone.textContent = T[state.lang].artAssetNone; sel.appendChild(oNone);
    sel.value = cur;
    if (sel.value !== cur) sel.value = "auto";
    sel.hidden = false;
    const empty = $("artAssetEmpty");
    if (empty) empty.hidden = artManifest.length > 0;
  }
  function buildGreetChips() {
    const wrap = $("greetChips");
    wrap.innerHTML = "";
    OCCASIONS[state.occasion].greetings[state.lang].forEach(function (g) {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = g;
      b.onclick = function () { state.message = g; $("fMessage").value = g; refresh(); saveDraft(); };
      wrap.appendChild(b);
    });
  }

  function isCanned(msg) {
    const m = (msg || "").trim();
    if (!m) return true;
    for (const ok in OCCASIONS) {
      for (const lg of ["en", "it", "es", "de"]) {
        if (OCCASIONS[ok].greetings[lg].indexOf(m) !== -1) return true;
      }
    }
    return false;
  }

  function setOccasion(key) {
    state.occasion = key;
    state.sympathyOverride = false;
    state.preset = OCCASIONS[key].presets[0];
    if (isCanned(state.message)) state.message = OCCASIONS[key].greetings[state.lang][0];
    $("fMessage").value = state.message;
    buildOccasionSeg(); buildStyleSeg(); buildGreetChips(); applyPlaceholders();
    refresh(); saveDraft();
  }
  function setLang(lang) {
    state.lang = lang;
    if (isCanned(state.message)) state.message = OCCASIONS[state.occasion].greetings[lang][0];
    /* keep the auto date in sync with the newly selected locale */
    if (state.dateAuto !== false && (!state.date || state.dateAuto)) state.date = defaultDate(lang);
    $("fMessage").value = state.message;
    $("fDate").value = state.date;
    $("langSel").value = lang;
    applyI18n(); buildOccasionSeg(); buildStyleSeg(); buildGreetChips(); buildArtAssetOptions();
    refresh(); saveDraft();
  }

  function currentFormat() {
    const el = document.querySelector('input[name="fmt"]:checked');
    return el ? el.value : "home";
  }
  function updateExportBar() {
    const t = T[state.lang];
    const fmt = currentFormat();
    const paper = $("selPaper").value;
    const size = $("selSize").value;
    let title;
    if (fmt === "home") title = t.fHome + " · " + (paper === "a4" ? "A4" : "US Letter");
    else if (fmt === "shop") title = t.fShop + " · " + ({ "5x7": "5×7", "a6": "A6", "a5": "A5" }[size] || size);
    else title = t.fMini;
    $("exportBarTitle").textContent = title;
  }

  function refresh() {
    $("statusBadge").textContent = unlocked ? T[state.lang].unlocked : T[state.lang].free;
    $("statusBadge").classList.toggle("ok", unlocked);
    $("unlockBox").style.display = unlocked ? "none" : "";
    const um = $("unlockedMsg");
    if (um) {
      um.hidden = !unlocked;
      um.textContent = unlocked ? (T[state.lang].licOk + (unlockedTier ? " · " + (TIER_NAME[unlockedTier] || "") : "")) : "";
    }
    $("buySingle").href = state.payhipSingle || "#";
    $("buyBundle").href = state.payhipBundle || "#";
    $("printHint").textContent = T[state.lang]["hint" + { home: "Home", shop: "Shop", mini: "Mini" }[currentFormat()]];
    updateMsgCount();
    updateExportBar();
    syncArtControls();
    renderPreview();
    applyZoom();
  }

  function syncFields() {
    $("langSel").value = state.lang;
    $("fRecipient").value = state.recipient;
    $("fSender").value = state.sender;
    $("fMessage").value = state.message;
    $("fDate").value = state.date;
    $("fGift").value = state.gift;
    $("payhipSingle").value = state.payhipSingle;
    $("payhipBundle").value = state.payhipBundle;
  }

  function syncArtControls() {
    const a = state.art;
    const en = $("artEnable"); if (en) en.checked = a.enabled !== false;
    const as = $("artAsset"); if (as) as.value = a.asset;
    const ti = $("artTint"); if (ti) ti.value = a.tint;
    const tx = $("artTexture"); if (tx) tx.value = a.texture;
    const op = $("artTexOpacity"); if (op) op.value = a.textureOpacity;
    const ac = $("artAccent"); if (ac) ac.value = a.accent;
    updateArtReadouts();
    applyArtDisabledState();
  }
  function updateArtReadouts() {
    const a = state.art;
    const tv = $("artTintVal"); if (tv) tv.textContent = Math.round(a.tint * 100) + "%";
    const ov = $("artTexOpacityVal"); if (ov) ov.textContent = Math.round(a.textureOpacity * 100) + "%";
  }
  function applyArtDisabledState() {
    const body = $("artBody");
    if (body) body.classList.toggle("disabled", state.art.enabled === false);
  }

  function bindUI() {
    $("langSel").addEventListener("change", function (e) { setLang(e.target.value); });
    $("fRecipient").addEventListener("input", function (e) { state.recipient = e.target.value; refresh(); saveDraft(); });
    $("fSender").addEventListener("input", function (e) { state.sender = e.target.value; refresh(); saveDraft(); });
    $("fMessage").addEventListener("input", function (e) { state.message = e.target.value; refresh(); saveDraft(); });
    $("fDate").addEventListener("input", function (e) { state.date = e.target.value; state.dateAuto = false; refresh(); saveDraft(); });
    $("fGift").addEventListener("input", function (e) { state.gift = e.target.value; refresh(); saveDraft(); });

    /* artwork & layers */
    if ($("artEnable")) $("artEnable").addEventListener("change", function (e) {
      state.art.enabled = e.target.checked; applyArtDisabledState(); refresh(); saveDraft();
    });
    if ($("artAsset")) $("artAsset").addEventListener("change", function (e) {
      state.art.asset = e.target.value; refresh(); saveDraft();
    });
    if ($("artTint")) $("artTint").addEventListener("input", function (e) {
      state.art.tint = parseFloat(e.target.value) || 0; updateArtReadouts(); refresh();
    });
    if ($("artTint")) $("artTint").addEventListener("change", function () { saveDraft(); });
    if ($("artTexture")) $("artTexture").addEventListener("change", function (e) {
      state.art.texture = e.target.value; refresh(); saveDraft();
    });
    if ($("artTexOpacity")) $("artTexOpacity").addEventListener("input", function (e) {
      state.art.textureOpacity = parseFloat(e.target.value) || 0; updateArtReadouts(); refresh();
    });
    if ($("artTexOpacity")) $("artTexOpacity").addEventListener("change", function () { saveDraft(); });
    if ($("artAccent")) $("artAccent").addEventListener("change", function (e) {
      state.art.accent = e.target.value; refresh(); saveDraft();
    });
    if ($("sympathyOverride")) $("sympathyOverride").addEventListener("change", function (e) {
      state.sympathyOverride = e.target.checked;
      if (!state.sympathyOverride && isPlayfulStyle(state.preset)) state.preset = OCCASIONS[state.occasion].presets[0];
      buildStyleSeg(); refresh(); saveDraft();
    });

    $("themeBtn").addEventListener("click", function () {
      state.theme = state.theme === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", state.theme);
      saveDraft();
    });

    /* view tabs */
    $("viewTabs").addEventListener("click", function (e) {
      const b = e.target.closest("button[data-view]");
      if (!b) return;
      state.view = b.dataset.view;
      $("viewTabs").querySelectorAll("button").forEach(function (x) { x.classList.toggle("on", x === b); });
      applyView(); saveDraft();
    });
    /* zoom */
    $("zoomCtl").addEventListener("click", function (e) {
      const b = e.target.closest("button[data-zoom]");
      if (!b) return;
      state.zoom = b.dataset.zoom;
      $("zoomCtl").querySelectorAll("button").forEach(function (x) { x.classList.toggle("on", x === b); });
      applyZoom(); saveDraft();
    });

    /* export modal */
    $("exportBtn").addEventListener("click", function () { $("exportModal").hidden = false; refresh(); });
    document.querySelectorAll("[data-close]").forEach(function (el) {
      el.addEventListener("click", function () { $("exportModal").hidden = true; });
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") $("exportModal").hidden = true; });

    document.querySelectorAll('input[name="fmt"]').forEach(function (r) {
      r.addEventListener("change", function () {
        document.querySelectorAll(".fmt-opt").forEach(function (l) { l.classList.toggle("on", l.contains(document.querySelector('input[name="fmt"]:checked'))); });
        const fmt = currentFormat();
        $("rowPaper").hidden = fmt !== "home";
        $("rowSize").hidden = fmt !== "shop";
        $("printHint").textContent = T[state.lang]["hint" + { home: "Home", shop: "Shop", mini: "Mini" }[fmt]];
        updateExportBar();
      });
    });
    $("downloadBtn").addEventListener("click", function () {
      if (window.PaperPulseExport && window.PaperPulseExport.exportPDF) {
        window.PaperPulseExport.exportPDF({
          format: currentFormat(),
          paper: $("selPaper").value,
          size: $("selSize").value
        });
      }
    });

    /* license */
    $("applyLicense").addEventListener("click", function () {
      const code = normalizeLicense($("licenseInput").value);
      const msg = $("licenseMsg");
      if (validateLicense(code)) {
        unlocked = true; unlockCode = code; unlockedTier = licenseTier(code);
        try { localStorage.setItem(LIC_KEY, unlockCode); } catch (e) {}
        msg.textContent = T[state.lang].licOk; msg.className = "licmsg ok";
        toast(T[state.lang].toastUnlocked);
        refresh();
      } else {
        msg.textContent = T[state.lang].licBad; msg.className = "licmsg bad";
        toast(T[state.lang].toastBadCode);
      }
    });
    $("licenseInput").addEventListener("keydown", function (e) { if (e.key === "Enter") $("applyLicense").click(); });

    /* payhip config */
    $("payhipSingle").addEventListener("input", function (e) { state.payhipSingle = e.target.value; $("buySingle").href = e.target.value || "#"; saveDraft(); });
    $("payhipBundle").addEventListener("input", function (e) { state.payhipBundle = e.target.value; $("buyBundle").href = e.target.value || "#"; saveDraft(); });
    $("selPaper").addEventListener("change", function () { updateExportBar(); renderSheetIfVisible(); });
    $("selSize").addEventListener("change", updateExportBar);

    /* json backup */
    $("exportJson").addEventListener("click", function () {
      const blob = new Blob([JSON.stringify({ app: "PaperPulse", version: 1, state: state }, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = "paperpulse-preset.json";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 3000);
    });
    $("importJson").addEventListener("click", function () { $("importFile").click(); });
    $("importFile").addEventListener("change", function (e) {
      const f = e.target.files[0]; if (!f) return;
      const rd = new FileReader();
      rd.onload = function () {
        try {
          const d = JSON.parse(rd.result);
          if (d && d.state) Object.assign(state, d.state);
          state.art = normalizeArt(state.art);
          state.sympathyOverride = state.sympathyOverride === true;
          syncFields(); applyI18n(); buildOccasionSeg(); buildStyleSeg(); buildGreetChips(); buildArtAssetOptions();
          syncViewControls(); refresh();
          toast(T[state.lang].toastImported);
        } catch (err) {}
      };
      rd.readAsText(f);
      e.target.value = "";
    });
  }

  function renderSheetIfVisible() { if (state.view === "sheet") renderSheet(currentCfg()); }

  function syncViewControls() {
    $("viewTabs").querySelectorAll("button[data-view]").forEach(function (x) { x.classList.toggle("on", x.dataset.view === state.view); });
    $("zoomCtl").querySelectorAll("button[data-zoom]").forEach(function (x) { x.classList.toggle("on", x.dataset.zoom === state.zoom); });
    $("board").dataset.view = state.view;
  }

  /* ------------------------------------------------------------------
     11. License validation
     ------------------------------------------------------------------ */
  function normalizeLicense(code) { return String(code == null ? "" : code).trim().toUpperCase(); }
  function validateLicense(code) { return !!LICENSE_KEYS[normalizeLicense(code)]; }
  function licenseTier(code) { return LICENSE_KEYS[normalizeLicense(code)] || null; }

  /* ------------------------------------------------------------------
     12. Boot
     ------------------------------------------------------------------ */
  function boot() {
    loadDraft();
    document.documentElement.setAttribute("data-theme", state.theme || "light");
    if (state.dateAuto == null) state.dateAuto = !state.date;
    if (!state.date || state.dateAuto) state.date = defaultDate(state.lang);
    if (!state.view) state.view = "all";
    if (!state.zoom) state.zoom = "1";
    unlocked = !!(unlockCode && validateLicense(unlockCode));
    unlockedTier = unlocked ? licenseTier(unlockCode) : null;
    applyI18n();
    syncFields();
    syncViewControls();
    buildOccasionSeg();
    buildStyleSeg();
    buildGreetChips();
    buildArtAssetOptions();
    bindUI();
    refresh();

    /* local AI artwork manifest (optional — procedural fallback covers offline) */
    loadArtManifest();

    /* re-render once web fonts are ready (canvas needs the real faces) */
    if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
      document.fonts.ready.then(function () { renderPreview(); renderSheetIfVisible(); });
    }
  }

  /* ------------------------------------------------------------------
     13. Shared API for export-pdf.js
     ------------------------------------------------------------------ */
  window.PaperPulse = {
    FONT: FONT,
    getState: function () { return state; },
    isUnlocked: function () { return unlocked; },
    currentCfg: currentCfg,
    /* Re-derive the config with the latest localized values (regenerates the
       auto date for the active language) so exports match the preview. */
    prepareExport: function () {
      if (state.dateAuto) state.date = defaultDate(state.lang);
      return currentCfg();
    },
    paintFace: paintFace,
    toast: toast,
    T: T
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
