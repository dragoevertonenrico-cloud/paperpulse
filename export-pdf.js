/* =====================================================================
   PaperPulse — export-pdf.js
   Zero-dependency, client-side print-ready PDF generator (no backend).

   Step 3:
   - Home print (A4 / US Letter): folded layout with clear fold guide
     lines and a safe-margin guide.
   - Print shop / copy center (5×7, A6, A5): 3 mm bleed + crop marks +
     TrimBox / BleedBox.
   - Gift enclosure / florist: compact mini-card (front, inside, back).
   - Fonts are awaited and text fitting is re-run (via PaperPulse.prepareExport)
     right before rendering, so pages match the preview without clipping or
     missing localized dates.
   Reuses the shared card painter from window.PaperPulse (WYSIWYG).
   ===================================================================== */
(function () {
  "use strict";

  var PP = window.PaperPulse;
  if (!PP) { console.error("PaperPulse core (app.js) must load before export-pdf.js"); return; }

  var EXPORT_DPI = 300;
  var SAFE_MM = 6;                                     /* home-print safe margin guide */
  var mm2pt = function (m) { return m * 72 / 25.4; };
  var mm2px = function (m) { return m / 25.4 * EXPORT_DPI; };

  function makeCanvas(wPx, hPx) {
    var c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(wPx));
    c.height = Math.max(1, Math.round(hPx));
    return c;
  }
  function canvasToJPEGBytes(canvas, quality) {
    var url = canvas.toDataURL("image/jpeg", quality || 0.93);
    var b64 = url.split(",")[1];
    var bin = atob(b64);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }

  /* Wait for web fonts so the export uses the real faces (never clips).
     Falls back after a short timeout if the Font Loading API is missing/slow. */
  function fontsReady() {
    if (!(document.fonts && document.fonts.ready)) return Promise.resolve();
    return Promise.race([
      Promise.resolve(document.fonts.ready).catch(function () {}),
      new Promise(function (res) { setTimeout(res, 2500); })
    ]);
  }

  function rectGuide(guides, x1, y1, x2, y2) {
    guides.push({ x1: x1, y1: y1, x2: x2, y2: y2, dash: [4, 4], color: [0.72, 0.72, 0.72], lw: 0.4 });
  }

  /* Flat page: one card side at trim size with bleed + crop marks + boxes */
  function buildFlatPage(trimW, trimH, face, cfg, opt) {
    opt = opt || {};
    var bleed = opt.bleed != null ? opt.bleed : 3;
    var markOff = opt.markOff != null ? opt.markOff : 4;
    var markLen = opt.markLen != null ? opt.markLen : 5;
    var pad = markOff + markLen;
    var mediaW = trimW + pad * 2, mediaH = trimH + pad * 2;
    var c = makeCanvas(mm2px(mediaW), mm2px(mediaH));
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, c.width, c.height);
    var content = { x: mm2px(pad), y: mm2px(pad), w: mm2px(trimW), h: mm2px(trimH) };
    var panel = { x: mm2px(pad - bleed), y: mm2px(pad - bleed), w: mm2px(trimW + bleed * 2), h: mm2px(trimH + bleed * 2) };
    PP.paintFace(ctx, content, panel, face, cfg);

    var L = pad, T = pad, R = pad + trimW, B = pad + trimH;
    var o0 = pad - markOff, o1 = pad - markOff - markLen;
    var guides = [];
    var cm = function (x1, y1, x2, y2) { guides.push({ x1: x1, y1: y1, x2: x2, y2: y2, dash: null, color: [0, 0, 0], lw: 0.5 }); };
    cm(o0, T, o1, T); cm(L, o0, L, o1);
    cm(mediaW - o0, T, mediaW - o1, T); cm(R, o0, R, o1);
    cm(o0, B, o1, B); cm(L, mediaH - o0, L, mediaH - o1);
    cm(mediaW - o0, B, mediaW - o1, B); cm(R, mediaH - o0, R, mediaH - o1);

    return {
      mediaW_mm: mediaW, mediaH_mm: mediaH, canvas: c, guides: guides,
      trimMM: { x: L, y: T, w: trimW, h: trimH },
      bleedMM: { x: L - bleed, y: T - bleed, w: trimW + bleed * 2, h: trimH + bleed * 2 }
    };
  }

  /* Folded sheet: two panels per page, fold line + optional safe margin */
  function buildFoldPage(sheetW, sheetH, leftFace, rightFace, cfg, opt) {
    opt = opt || {};
    var c = makeCanvas(mm2px(sheetW), mm2px(sheetH));
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, c.width, c.height);
    var halfW = sheetW / 2;
    var leftRect = { x: 0, y: 0, w: mm2px(halfW), h: mm2px(sheetH) };
    var rightRect = { x: mm2px(halfW), y: 0, w: mm2px(halfW), h: mm2px(sheetH) };
    PP.paintFace(ctx, leftRect, leftRect, leftFace, cfg);
    PP.paintFace(ctx, rightRect, rightRect, rightFace, cfg);

    var guides = [
      { x1: halfW, y1: 0, x2: halfW, y2: sheetH, dash: [6, 6], color: [0.45, 0.45, 0.45], lw: 0.6 },
      { x1: halfW - 4, y1: 2, x2: halfW + 4, y2: 2, dash: null, color: [0.45, 0.45, 0.45], lw: 0.6 },
      { x1: halfW - 4, y1: sheetH - 2, x2: halfW + 4, y2: sheetH - 2, dash: null, color: [0.45, 0.45, 0.45], lw: 0.6 }
    ];
    if (opt.safe) {
      var s = opt.safe;
      rectGuide(guides, s, s, sheetW - s, s);
      rectGuide(guides, sheetW - s, s, sheetW - s, sheetH - s);
      rectGuide(guides, sheetW - s, sheetH - s, s, sheetH - s);
      rectGuide(guides, s, sheetH - s, s, s);
    }
    return { mediaW_mm: sheetW, mediaH_mm: sheetH, canvas: c, guides: guides, trimMM: null, bleedMM: null };
  }

  function latin1(str) {
    var b = new Uint8Array(str.length);
    for (var i = 0; i < str.length; i++) b[i] = str.charCodeAt(i) & 0xff;
    return b;
  }
  function serializePDF(objects) {
    var chunks = [], len = 0, offsets = [];
    var pushStr = function (s) { var b = latin1(s); chunks.push(b); len += b.length; };
    var pushBin = function (b) { chunks.push(b); len += b.length; };

    pushStr("%PDF-1.4\n");
    pushBin(new Uint8Array([0x25, 0xE2, 0xE3, 0xCF, 0xD3, 0x0A]));

    objects.forEach(function (o, i) {
      offsets[i] = len;
      if (o.stream) {
        pushStr((i + 1) + " 0 obj\n" + o.head + "\nstream\n");
        pushBin(o.stream);
        pushStr("\nendstream\nendobj\n");
      } else {
        pushStr((i + 1) + " 0 obj\n" + o.head + "\nendobj\n");
      }
    });

    var xrefStart = len;
    var xref = "xref\n0 " + (objects.length + 1) + "\n0000000000 65535 f \n";
    for (var i = 0; i < offsets.length; i++) xref += String(offsets[i]).padStart(10, "0") + " 00000 n \n";
    pushStr(xref);
    pushStr("trailer\n<< /Size " + (objects.length + 1) + " /Root 1 0 R >>\nstartxref\n" + xrefStart + "\n%%EOF");

    var out = new Uint8Array(len), p = 0;
    chunks.forEach(function (c) { out.set(c, p); p += c.length; });
    return out;
  }

  function assemblePDF(pages) {
    var objects = [];
    var n = pages.length;
    var pageNums = [], contentNums = [], imageNums = [];
    for (var i = 0; i < n; i++) { pageNums.push(3 + i * 3); contentNums.push(4 + i * 3); imageNums.push(5 + i * 3); }

    objects.push({ head: "<< /Type /Catalog /Pages 2 0 R >>" });
    objects.push({ head: "<< /Type /Pages /Kids [" + pageNums.map(function (x) { return x + " 0 R"; }).join(" ") + "] /Count " + n + " >>" });

    for (var k = 0; k < n; k++) {
      var p = pages[k];
      var img = canvasToJPEGBytes(p.canvas, 0.93);
      var wPx = p.canvas.width, hPx = p.canvas.height;
      var mediaW = mm2pt(p.mediaW_mm), mediaH = mm2pt(p.mediaH_mm);

      var cs = "q\n" + mediaW.toFixed(3) + " 0 0 " + mediaH.toFixed(3) + " 0 0 cm\n/Im0 Do\nQ\n";
      p.guides.forEach(function (g) {
        var x1 = mm2pt(g.x1), x2 = mm2pt(g.x2);
        var y1 = mm2pt(p.mediaH_mm - g.y1), y2 = mm2pt(p.mediaH_mm - g.y2);
        cs += "q\n" + g.color.join(" ") + " RG " + g.lw + " w\n";
        if (g.dash) cs += "[" + g.dash.join(" ") + "] 0 d\n";
        cs += x1.toFixed(3) + " " + y1.toFixed(3) + " m " + x2.toFixed(3) + " " + y2.toFixed(3) + " l S\nQ\n";
      });
      var csBytes = latin1(cs);

      var boxes = "";
      if (p.trimMM) {
        var tr = p.trimMM;
        var tx0 = mm2pt(tr.x), ty0 = mm2pt(p.mediaH_mm - (tr.y + tr.h));
        var tx1 = mm2pt(tr.x + tr.w), ty1 = mm2pt(p.mediaH_mm - tr.y);
        boxes += " /TrimBox [" + [tx0, ty0, tx1, ty1].map(function (v) { return v.toFixed(3); }).join(" ") + "]";
        var b = p.bleedMM;
        var bx0 = mm2pt(b.x), by0 = mm2pt(p.mediaH_mm - (b.y + b.h));
        var bx1 = mm2pt(b.x + b.w), by1 = mm2pt(p.mediaH_mm - b.y);
        boxes += " /BleedBox [" + [bx0, by0, bx1, by1].map(function (v) { return v.toFixed(3); }).join(" ") + "]";
      }

      objects.push({
        head: "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + mediaW.toFixed(3) + " " + mediaH.toFixed(3) + "]" + boxes +
          " /Resources << /XObject << /Im0 " + imageNums[k] + " 0 R >> /ProcSet [/PDF /ImageC] >> /Contents " + contentNums[k] + " 0 R >>"
      });
      objects.push({ head: "<< /Length " + csBytes.length + " >>", stream: csBytes });
      objects.push({
        head: "<< /Type /XObject /Subtype /Image /Width " + wPx + " /Height " + hPx +
          " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + img.length + " >>",
        stream: img
      });
    }
    return serializePDF(objects);
  }

  var SIZES = { "5x7": { w: 127, h: 177.8 }, "a6": { w: 105, h: 148 }, "a5": { w: 148, h: 210 }, "mini": { w: 89, h: 51 } };
  var SHEETS = { "a4": { w: 297, h: 210 }, "letter": { w: 279.4, h: 215.9 } };

  function buildPages(fmt, opts, cfg) {
    var pages = [];
    if (fmt === "home") {
      var s = SHEETS[opts.paper] || SHEETS.a4;
      pages.push(buildFoldPage(s.w, s.h, "back", "front", cfg, { safe: SAFE_MM }));    /* page 1: outside */
      pages.push(buildFoldPage(s.w, s.h, "blank", "inside", cfg, { safe: SAFE_MM }));  /* page 2: inside spread */
    } else if (fmt === "shop") {
      var sz = SIZES[opts.size] || SIZES["5x7"];
      var b = { bleed: 3, markOff: 4, markLen: 5 };
      pages.push(buildFlatPage(sz.w, sz.h, "front", cfg, b));
      pages.push(buildFlatPage(sz.w, sz.h, "inside", cfg, b));
      pages.push(buildFlatPage(sz.w, sz.h, "back", cfg, b));
    } else {
      var mn = SIZES.mini;
      var bm = { bleed: 2, markOff: 3, markLen: 4 };
      pages.push(buildFlatPage(mn.w, mn.h, "front", cfg, bm));
      pages.push(buildFlatPage(mn.w, mn.h, "inside", cfg, bm));
      pages.push(buildFlatPage(mn.w, mn.h, "back", cfg, bm));
    }
    return pages;
  }

  function exportPDF(opts) {
    opts = opts || {};
    var fmt = opts.format || "home";
    return fontsReady().then(function () {
      var st = PP.getState();
      try {
        /* re-run text fitting with the latest localized values (auto date) */
        var cfg = PP.prepareExport ? PP.prepareExport() : PP.currentCfg();
        var bytes = assemblePDF(buildPages(fmt, opts, cfg));
        var blob = new Blob([bytes], { type: "application/pdf" });
        var url = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = url;
        a.download = "paperpulse-" + fmt + "-" + st.occasion + "-" + st.lang + ".pdf";
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
        PP.toast(PP.T[st.lang].toastDone);
      } catch (e) {
        console.error("PaperPulse export failed:", e);
        PP.toast((PP.T[st.lang] && PP.T[st.lang].toastExportFail) || "Export failed");
      }
    });
  }

  window.PaperPulseExport = { exportPDF: exportPDF };
})();
