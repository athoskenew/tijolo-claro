(function () {
  'use strict';
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  window.TijoloVisual = {
    render: function (el, data) {
      if (!el) return;
      if (!data) {
        el.innerHTML = '<svg viewBox="0 0 420 130" role="img" aria-label="Esquema de parede de alvenaria">' +
          '<rect x="16" y="18" width="388" height="94" rx="10" fill="#FFF7ED" stroke="#FDBA74" stroke-dasharray="5 4"/>' +
          '<text x="210" y="68" text-anchor="middle" font-size="13" fill="#9A3412" font-family="Inter,sans-serif">Preencha as medidas para ver o esquema da parede</text>' +
          '</svg>';
        return;
      }
      var rows = Math.max(3, Math.min(7, data.fiadas || 5));
      var cols = Math.max(4, Math.min(8, data.colunas || 6));
      var x0 = 26, y0 = 34, w = 230, h = 76;
      var rh = h / rows;
      var cw = w / cols;
      var bricks = '';
      var fill = data.cor || '#C2410C';
      var stroke = '#F1F5F9';
      for (var r = 0; r < rows; r++) {
        var offset = (r % 2 === 1) ? cw * 0.5 : 0;
        var y = y0 + r * rh;
        if (offset > 0) {
          bricks += '<rect x="' + x0.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + (offset - 1.5).toFixed(1) + '" height="' + (rh - 1.5).toFixed(1) + '" rx="2" fill="' + fill + '" opacity="0.88"/>';
        }
        for (var c = 0; c < cols; c++) {
          var bx = x0 + offset + c * cw;
          if (bx >= x0 + w - 1) break;
          var bw = Math.min(cw - 1.5, x0 + w - bx);
          if (bw < 3) break;
          bricks += '<rect x="' + bx.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + (rh - 1.5).toFixed(1) + '" rx="2" fill="' + fill + '" opacity="' + ((r + c) % 2 === 0 ? '0.94' : '0.82') + '"/>';
        }
      }
      var svg = '<svg viewBox="0 0 420 144" role="img" aria-label="' + esc(data.titulo) + '">' +
        '<text x="26" y="20" font-size="12.5" font-weight="600" fill="#0F172A" font-family="Inter,sans-serif">' + esc(data.titulo) + '</text>' +
        '<rect x="' + (x0 - 2) + '" y="' + (y0 - 2) + '" width="' + (w + 4) + '" height="' + (h + 4) + '" rx="4" fill="' + stroke + '" stroke="#CBD5E1"/>' +
        bricks +
        '<rect x="270" y="34" width="132" height="76" rx="8" fill="#FFFFFF" stroke="#E2E8F0"/>' +
        '<text x="282" y="56" font-size="11" fill="#64748B" font-family="Inter,sans-serif">TOTAL C/ QUEBRA</text>' +
        '<text x="282" y="77" font-size="16" font-weight="700" fill="#C2410C" font-family="Space Grotesk,Inter,sans-serif">' + esc(data.destaque) + '</text>' +
        '<text x="282" y="96" font-size="11" fill="#334155" font-family="Inter,sans-serif">' + esc(data.sub) + '</text>' +
        '<text x="26" y="131" font-size="11.5" fill="#475569" font-family="Inter,sans-serif">' + esc(data.rodape) + '</text>' +
        '</svg>';
      el.innerHTML = svg;
    }
  };
})();
