(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var elModo = $('modo');
  var pParede = $('panel-parede');
  var pArea = $('panel-area');
  var resMain = $('res-main');
  var resSub = $('res-sub');
  var resGrid = $('res-grid');
  var fig = $('fig');
  var btnCopy = $('btn-copy');
  var lastCopy = '';

  var TIPOS = {
    baiano8: { nome: 'Bloco cerâmico 8 furos (9×19×19)', un: 'blocos', porM2: 25, argL: 15, cor: '#C2410C' },
    baiano9: { nome: 'Bloco cerâmico 9 furos (11,5×14×24)', un: 'blocos', porM2: 28, argL: 17, cor: '#B45309' },
    ceramico14: { nome: 'Bloco cerâmico 14×19×29', un: 'blocos', porM2: 17, argL: 14, cor: '#C2410C' },
    concreto14: { nome: 'Bloco de concreto 14×19×39', un: 'blocos', porM2: 12.5, argL: 13, cor: '#475569' },
    macico: { nome: 'Tijolo maciço 5×10×20 (meia vez)', un: 'tijolos', porM2: 80, argL: 25, cor: '#9A3412' }
  };

  function num(el) {
    if (!el) return NaN;
    var s = String(el.value || '').trim();
    if (!s) return NaN;
    if (s.indexOf(',') !== -1) {
      s = s.replace(/\./g, '').replace(',', '.');
    } else if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
      s = s.replace(/\./g, '');
    }
    var n = parseFloat(s);
    return isFinite(n) ? n : NaN;
  }

  function fmt(v, d) {
    return Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
  }

  function moeda(v) {
    return 'R$ ' + fmt(v, 2);
  }

  function tiles(arr) {
    return arr.map(function (t) {
      return '<div class="res-tile"><span>' + t[0] + '</span><strong>' + t[1] + '</strong></div>';
    }).join('');
  }

  function modoAtual() {
    return (elModo && elModo.value) === 'area' ? 'area' : 'parede';
  }

  function syncModo() {
    var m = modoAtual();
    if (pParede) pParede.hidden = m !== 'parede';
    if (pArea) pArea.hidden = m !== 'area';
    calc();
  }

  function renderResult(areaLiq, tipoKey, perdaPct, precoUnit, metaDesc) {
    var tipo = TIPOS[tipoKey] || TIPOS.baiano8;
    if (!isFinite(perdaPct) || perdaPct < 0) perdaPct = 10;
    if (perdaPct > 50) perdaPct = 50;

    var qtdLiq = Math.ceil(areaLiq * tipo.porM2);
    var qtdTot = Math.ceil(areaLiq * tipo.porM2 * (1 + perdaPct / 100));
    var argL = areaLiq * tipo.argL;
    var cimKg = argL * 0.20; // ~200 kg de cimento por m³ de argamassa mista 1:2:8
    var sacos = Math.max(1, Math.ceil(cimKg / 50));
    var areiaM3 = argL * 0.0011;

    var labelUn = qtdTot === 1 ? tipo.un.slice(0, -1) : tipo.un;
    resMain.textContent = fmt(qtdTot, 0) + ' ' + labelUn;
    resMain.setAttribute('data-peek-value', resMain.textContent);

    var subTxt = 'Área líquida de ' + fmt(areaLiq, 2) + ' m² · ' + fmt(tipo.porM2, tipo.porM2 % 1 ? 1 : 0) + ' un/m² + ' + fmt(perdaPct, 0) + '% de quebra';
    if (precoUnit > 0) {
      subTxt += ' · custo est.: ' + moeda(qtdTot * precoUnit);
    }
    resSub.textContent = subTxt;

    var cards = [
      ['Sem margem de quebra', fmt(qtdLiq, 0) + ' ' + tipo.un],
      ['Argamassa de assentamento', fmt(argL, 0) + ' litros'],
      ['Cimento (sacos de 50 kg)', sacos + (sacos === 1 ? ' saco' : ' sacos') + ' (~' + fmt(cimKg, 0) + ' kg)'],
      ['Areia média estimada', fmt(areiaM3, 2) + ' m³']
    ];
    if (precoUnit > 0) {
      cards[3] = ['Custo est. dos ' + tipo.un, moeda(qtdTot * precoUnit) + ' (' + fmt(areiaM3, 2) + ' m³ areia)'];
    }
    resGrid.innerHTML = tiles(cards);

    lastCopy = 'Tijolo Claro — ' + tipo.nome + ' em ' + fmt(areaLiq, 2) + ' m² líquidos: ' + fmt(qtdTot, 0) + ' ' + labelUn + ' (com ' + fmt(perdaPct, 0) + '% de quebra), ' + fmt(argL, 0) + ' L de argamassa, ' + sacos + ' saco(s) de cimento 50 kg e ' + fmt(areiaM3, 2) + ' m³ de areia.';

    window.TijoloVisual.render(fig, {
      titulo: tipo.nome,
      destaque: fmt(qtdTot, 0) + ' ' + labelUn,
      sub: fmt(areaLiq, 1) + ' m² · +' + fmt(perdaPct, 0) + '% perda',
      rodape: metaDesc + ' · Argamassa ~' + fmt(argL, 0) + ' L (' + sacos + ' saco' + (sacos === 1 ? '' : 's') + ' cim.)',
      cor: tipo.cor,
      fiadas: tipoKey === 'macico' ? 7 : (tipoKey === 'concreto14' ? 4 : 5),
      colunas: tipoKey === 'concreto14' ? 5 : 6
    });
    if (window.Kit && Kit.show) Kit.show({ mode: modoAtual(), total: qtdTot });
  }

  function clearResult(msg) {
    resMain.textContent = '—';
    resSub.textContent = msg;
    resGrid.innerHTML = '';
    lastCopy = '';
    window.TijoloVisual.render(fig, null);
    if (window.Kit && Kit.show) Kit.show(null);
  }

  function calc() {
    if (modoAtual() === 'parede') {
      var comp = num($('t-comp'));
      var alt = num($('t-alt'));
      var vaos = num($('t-vaos'));
      var perda = num($('t-perda'));
      var tipoKey = $('t-tipo') ? $('t-tipo').value : 'baiano8';
      if (!(comp > 0) || !(alt > 0)) {
        clearResult('Informe comprimento e altura da parede para calcular tijolos e argamassa.');
        return;
      }
      if (!isFinite(vaos) || vaos < 0) vaos = 0;
      var areaBruta = comp * alt;
      var areaLiq = Math.max(0, areaBruta - vaos);
      if (!(areaLiq > 0)) {
        clearResult('O desconto de portas e janelas é maior ou igual à área da parede.');
        return;
      }
      var desc = fmt(comp, 2) + ' m × ' + fmt(alt, 2) + ' m' + (vaos > 0 ? ' (−' + fmt(vaos, 1) + ' m² vãos)' : '');
      renderResult(areaLiq, tipoKey, perda, 0, desc);
    } else {
      var m2 = num($('a-m2'));
      var perdaA = num($('a-perda'));
      var preco = num($('a-preco'));
      var tipoKeyA = $('a-tipo') ? $('a-tipo').value : 'baiano8';
      if (!(m2 > 0)) {
        clearResult('Informe a área líquida em m² para estimar blocos, argamassa e custo.');
        return;
      }
      renderResult(m2, tipoKeyA, perdaA, isFinite(preco) && preco > 0 ? preco : 0, 'Área total ' + fmt(m2, 1) + ' m²');
    }
  }

  function exemplo() {
    if (modoAtual() === 'parede') {
      $('t-comp').value = '6,0';
      $('t-alt').value = '2,8';
      $('t-vaos').value = '1,8';
      $('t-tipo').value = 'baiano8';
      $('t-perda').value = '10';
    } else {
      $('a-m2').value = '45';
      $('a-tipo').value = 'concreto14';
      $('a-perda').value = '10';
      $('a-preco').value = '4,20';
    }
    calc();
  }

  function limpar() {
    ['t-comp', 't-alt', 't-vaos', 'a-m2', 'a-preco'].forEach(function (id) {
      var el = $(id);
      if (el) el.value = '';
    });
    calc();
  }

  if (btnCopy) {
    btnCopy.addEventListener('click', function () {
      if (!lastCopy) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(lastCopy).then(function () {
          if (window.Kit && Kit.toast) Kit.toast('Resumo copiado');
        });
      }
    });
  }

  if (elModo) {
    elModo.addEventListener('change', syncModo);
    elModo.addEventListener('ct-change', syncModo);
  }
  ['t-comp', 't-alt', 't-vaos', 't-tipo', 't-perda', 'a-m2', 'a-tipo', 'a-perda', 'a-preco'].forEach(function (id) {
    var el = $(id);
    if (!el) return;
    el.addEventListener('input', calc);
    el.addEventListener('change', calc);
  });

  if ($('btn-ex')) $('btn-ex').addEventListener('click', exemplo);
  if ($('btn-limpar')) $('btn-limpar').addEventListener('click', limpar);

  if (location.hash === '#area' && elModo) elModo.value = 'area';
  syncModo();
})();
