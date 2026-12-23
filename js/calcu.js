(function() {
  "use strict";
  var d = document, LANG = d.documentElement.lang || "es", C = window.Calcu;
  function T(s) {
    return window.TR ? window.TR(s) : s;
  }
  function $(id) {
    return d.getElementById(id);
  }
  function F(s) {
    var a = arguments;
    return T(s).replace(/\{(\d)\}/g, function(m, i) {
      return a[+i + 1];
    });
  }
  function fmt(n, dec) {
    return isFinite(n) ? Number(n).toLocaleString(LANG, {
      maximumFractionDigits: dec == null ? 4 : dec
    }) : "—";
  }
  function dinero(n) {
    return isFinite(n) ? Number(n).toLocaleString(LANG, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }) : "—";
  }
  function pct(n) {
    return isFinite(n) ? fmt(n, 4) + " %" : "—";
  }
  function poner(id, texto) {
    var e = $(id);
    if (e) e.textContent = texto == null ? "—" : texto;
  }
  function limpiar(ids) {
    ids.forEach(function(i) {
      poner(i, "—");
    });
  }
  function leer(id) {
    var e = $(id);
    if (!e) return NaN;
    var v = e.value.trim().replace(/\s/g, "");
    if (v === "") return NaN;
    if (v.indexOf(",") > -1 && v.indexOf(".") > -1) v = v.lastIndexOf(",") > v.lastIndexOf(".") ? v.replace(/\./g, "").replace(",", ".") : v.replace(/,/g, ""); else v = v.replace(",", ".");
    return /^[-+]?(\d+\.?\d*|\.\d+)$/.test(v) ? parseFloat(v) : NaN;
  }
  function lista(id) {
    var e = $(id);
    if (!e) return [];
    return e.value.split(/[\s;]+|,(?=\s|$)/).map(function(x) {
      return x.trim();
    }).filter(Boolean).map(function(x) {
      return parseFloat(x.indexOf(",") > -1 && x.indexOf(".") < 0 ? x.replace(",", ".") : x.replace(/,/g, ""));
    }).filter(function(x) {
      return isFinite(x);
    });
  }
  function opcion(id) {
    var li = d.querySelector('.desp[data-op="' + id + '"] [aria-selected="true"]');
    return li ? li.dataset.v : null;
  }
  function hoyISO() {
    var n = new Date;
    return n.getFullYear() + "-" + ("0" + (n.getMonth() + 1)).slice(-2) + "-" + ("0" + n.getDate()).slice(-2);
  }
  function ponerFecha(id, iso) {
    var p = iso.split("-");
    $(id + "-d").value = +p[2];
    $(id + "-m").value = +p[1];
    $(id + "-a").value = p[0];
  }
  function leerFecha(id) {
    var dd = +$(id + "-d").value, mm = +$(id + "-m").value, aa = +$(id + "-a").value;
    if (!dd || !mm || !aa || aa < 1e3) return null;
    var f = new Date(Date.UTC(aa, mm - 1, dd));
    if (f.getUTCFullYear() !== aa || f.getUTCMonth() !== mm - 1 || f.getUTCDate() !== dd) return null;
    return aa + "-" + ("0" + mm).slice(-2) + "-" + ("0" + dd).slice(-2);
  }
  function fechaLarga(iso) {
    return C.fecha(iso).toLocaleDateString(LANG, {
      timeZone: "UTC",
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  }
  function hora(id) {
    var m = /^(\d{1,2}):(\d{2})$/.exec($(id).value.trim());
    return m && +m[1] < 24 && +m[2] < 60 ? m[1] + ":" + m[2] : null;
  }
  var CALCS = {
    pct1: function() {
      var p = leer("a-p"), x = leer("a-x");
      poner("a-r", isNaN(p + x) ? "—" : fmt(C.porcentajeDe(p, x)));
    },
    pct2: function() {
      var a = leer("b-a"), b = leer("b-b");
      var r = C.queporcentajeEs(a, b);
      poner("b-r", isNaN(a + b) ? "—" : pct(r));
    },
    pct3: function() {
      var p = leer("c-p"), a = leer("c-a");
      poner("c-r", isNaN(p + a) || p === 0 ? "—" : fmt(a / p * 100));
    },
    aum1: function() {
      var x = leer("a-x"), p = leer("a-p"), mas = opcion("a-op") !== "menos";
      if (isNaN(x + p)) return limpiar([ "a-r", "a-d" ]);
      var r = mas ? C.aumentar(x, p) : C.disminuir(x, p);
      poner("a-r", fmt(r));
      poner("a-d", fmt(r - x));
    },
    aum2: function() {
      var de = leer("b-de"), a = leer("b-a");
      if (isNaN(de + a) || de === 0) return limpiar([ "b-r", "b-d" ]);
      poner("b-r", pct(C.cambioPorcentual(de, a)));
      poner("b-d", fmt(a - de));
    },
    desc1: function() {
      var pr = leer("a-precio"), p = leer("a-p");
      if (isNaN(pr + p)) return limpiar([ "a-fin", "a-aho" ]);
      var r = C.descuento(pr, p);
      poner("a-fin", dinero(r.final));
      poner("a-aho", dinero(r.ahorro));
    },
    desc2: function() {
      var f = leer("b-fin"), p = leer("b-p");
      if (isNaN(f + p) || p >= 100) return limpiar([ "b-ori", "b-aho" ]);
      var o = f / (1 - p / 100);
      poner("b-ori", dinero(o));
      poner("b-aho", dinero(o - f));
    },
    notas: function() {
      var filas = d.querySelectorAll("#nt-filas .cx-fila"), l = [], pesoTot = 0;
      filas.forEach(function(f) {
        var n = parseFloat(f.querySelector(".nt-nota").value.replace(",", ".")), p = parseFloat(f.querySelector(".nt-peso").value.replace(",", "."));
        if (isFinite(n) && isFinite(p) && p > 0) {
          l.push({
            nota: n,
            peso: p
          });
          pesoTot += p;
        }
      });
      poner("nt-prom", l.length ? fmt(C.promedioPonderado(l), 2) : "—");
      poner("nt-peso", l.length ? fmt(pesoTot) : "—");
      window.__notas = {
        prom: l.length ? C.promedioPonderado(l) : NaN,
        peso: pesoTot
      };
    },
    necesaria: function() {
      var n = window.__notas || {
        prom: NaN,
        peso: 0
      }, obj = leer("n-obj"), resto = leer("n-resto");
      if (!isFinite(n.prom) || isNaN(obj + resto) || resto <= 0) return poner("n-r", "—");
      poner("n-r", fmt(C.notaNecesaria(n.prom, n.peso, obj, resto), 2));
    },
    prom: function() {
      var v = lista("p-lista");
      if (!v.length) return limpiar([ "p-prom", "p-suma", "p-cant", "p-med", "p-min", "p-max" ]);
      var o = v.slice().sort(function(a, b) {
        return a - b;
      }), m = o.length >> 1;
      poner("p-prom", fmt(C.promedio(v)));
      poner("p-suma", fmt(v.reduce(function(a, b) {
        return a + b;
      }, 0)));
      poner("p-cant", fmt(v.length));
      poner("p-med", fmt(o.length % 2 ? o[m] : (o[m - 1] + o[m]) / 2));
      poner("p-min", fmt(o[0]));
      poner("p-max", fmt(o[o.length - 1]));
    },
    tres: function() {
      var a = leer("r-a"), b = leer("r-b"), c = leer("r-c");
      if (isNaN(a + b + c)) return poner("r-x", "—");
      var x = opcion("r-tipo") === "inv" ? c === 0 ? NaN : a * b / c : C.reglaDeTres(a, b, c);
      poner("r-x", fmt(x));
    },
    edad: function() {
      var n = leerFecha("e-nac"), h = leerFecha("e-hoy");
      if (!n || !h || n > h) return limpiar([ "e-an", "e-me", "e-di", "e-tot", "e-cum" ]);
      var r = C.edad(n, h);
      poner("e-an", fmt(r.anios));
      poner("e-me", fmt(r.meses));
      poner("e-di", fmt(r.dias));
      poner("e-tot", fmt(r.diasTotales));
      poner("e-cum", fmt(r.proximoCumple));
    },
    dif: function() {
      var a = leerFecha("d-a"), b = leerFecha("d-b");
      if (!a || !b) return limpiar([ "d-an", "d-me", "d-di", "d-dias", "d-sem" ]);
      var r = C.diferenciaFechas(a, b);
      poner("d-an", fmt(r.anios));
      poner("d-me", fmt(r.meses));
      poner("d-di", fmt(r.dias));
      poner("d-dias", fmt(r.diasTotales));
      poner("d-sem", fmt(r.semanas));
    },
    sumar: function() {
      var f = leerFecha("s-f"), n = leer("s-n");
      if (!f || isNaN(n) || Math.abs(n) > 3e6) return poner("s-r", "—");
      poner("s-r", fechaLarga(C.sumarDias(f, Math.round(n))));
    },
    horas: function() {
      var e = hora("h-ent"), s = hora("h-sal"), des = leer("h-des");
      if (isNaN(des)) des = 0;
      if (!e || !s) return limpiar([ "h-r", "h-dec" ]);
      var m = C.horasTrabajadas(e, s, des);
      if (m < 0) return limpiar([ "h-r", "h-dec" ]);
      poner("h-r", C.deMinutos(m));
      poner("h-dec", fmt(m / 60, 2));
    },
    suma: function() {
      var l = $("su-lista").value.split(/\n/).map(function(x) {
        return x.trim();
      }).filter(Boolean), tot = 0, ok = l.length > 0;
      l.forEach(function(x) {
        if (/^\d+(:\d{1,2})?$/.test(x)) tot += C.aMinutos(x); else ok = false;
      });
      if (!ok) return limpiar([ "su-r", "su-dec" ]);
      poner("su-r", C.deMinutos(tot));
      poner("su-dec", fmt(tot / 60, 2));
    },
    zona: function() {
      var f = leerFecha("z-f"), h = hora("z-h"), de = opcion("z-de"), a = opcion("z-a");
      if (!f || !h || !de || !a) return limpiar([ "z-r", "z-d" ]);
      try {
        var r = C.convertirZona(f + "T" + ("0" + h).slice(-5), de, a);
        poner("z-r", r.hora);
        poner("z-d", fechaLarga(r.fecha));
      } catch (e) {
        limpiar([ "z-r", "z-d" ]);
      }
    },
    habiles: function() {
      var a = leerFecha("h-a"), b = leerFecha("h-b");
      if (!a || !b) {
        limpiar([ "h-r", "h-corr", "h-descontados" ]);
        return pintarFeriados(null, null);
      }
      if (a > b) {
        var t = a;
        a = b;
        b = t;
      }
      var fer = {};
      $("h-fer").value.split(/[\s,;]+/).filter(function(x) {
        return /^\d{4}-\d{2}-\d{2}$/.test(x);
      }).forEach(function(x) {
        fer[x] = 1;
      });
      pintarFeriados(a, b).forEach(function(x) {
        fer[x] = 1;
      });
      var lista = Object.keys(fer);
      poner("h-r", fmt(C.diasHabiles(a, b, lista)));
      poner("h-corr", fmt(C.diferenciaFechas(a, b).diasTotales + 1));
      var n = lista.filter(function(x) {
        var w = C.fecha(x).getUTCDay();
        return x >= a && x <= b && w !== 0 && w !== 6;
      }).length;
      poner("h-descontados", fmt(n));
    },
    prestamo: function() {
      var cap = leer("p-cap"), tasa = leer("p-tasa"), pl = leer("p-plazo");
      if (opcion("p-unidad") === "a") pl *= 12;
      if (isNaN(cap + tasa + pl) || cap < 0 || tasa < 0 || pl < 1 || pl > 1200) return limpiar([ "p-cuota", "p-total", "p-int" ]);
      var r = C.cuota(cap, tasa, Math.round(pl), +(opcion("p-cap-tipo") || 12));
      poner("p-cuota", dinero(r.cuota));
      poner("p-total", dinero(r.total));
      poner("p-int", dinero(r.intereses));
    },
    interes: function() {
      var cap = leer("i-cap"), apo = leer("i-apo"), t = leer("i-tasa"), a = leer("i-anios");
      if (isNaN(apo)) apo = 0;
      if (isNaN(cap + t + a) || cap < 0 || a <= 0 || a > 100) return limpiar([ "i-fin", "i-aport", "i-int" ]);
      var r = C.interesCompuesto(cap, t, a, +(opcion("i-cap-tipo") || 1), apo);
      poner("i-fin", dinero(r.final));
      poner("i-aport", dinero(r.aportado));
      poner("i-int", dinero(r.intereses));
    },
    propina: function() {
      var c = leer("t-cta"), p = leer("t-p"), n = leer("t-n");
      if (isNaN(c + p + n) || n < 1) return limpiar([ "t-por", "t-prop", "t-tot" ]);
      var r = C.propina(c, p, Math.floor(n));
      poner("t-por", dinero(r.porPersona));
      poner("t-prop", dinero(r.propina));
      poner("t-tot", dinero(r.total));
    }
  };
  [ "longitud", "masa", "temperatura" ].forEach(function(tipo) {
    CALCS["uni-" + tipo] = function() {
      var v = leer("u-v"), de = opcion("u-de"), a = opcion("u-a");
      if (isNaN(v) || !de || !a) return limpiar([ "u-r", "u-f" ]);
      var r = C.convertir(tipo, v, de, a);
      var nom = function(id, u) {
        var li = d.querySelector('.desp[data-op="' + id + '"] [data-v="' + u + '"]');
        return li ? li.textContent : u;
      };
      poner("u-r", fmt(r, 6));
      poner("u-f", fmt(v, 6) + " " + nom("u-de", de) + " = " + fmt(r, 6) + " " + nom("u-a", a));
    };
  });
  var FER = {
    cc: null,
    datos: null,
    nombre: "",
    apagados: {},
    indice: null
  };
  function sinTildes(x) {
    return x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  }
  function nombrePais(cc) {
    try {
      return new Intl.DisplayNames(LANG, {
        type: "region"
      }).of(cc) || cc;
    } catch (e) {
      return cc;
    }
  }
  function pintarFeriados(a, b) {
    var cont = $("h-fer-lista"), ul = $("h-fer-ul"), tit = $("h-fer-tit"), usados = [];
    if (!cont) return usados;
    if (!FER.datos || !a) {
      cont.hidden = true;
      return usados;
    }
    var items = [], falta = false;
    for (var y = +a.slice(0, 4); y <= +b.slice(0, 4); y++) {
      var l = FER.datos.y[String(y)];
      if (!l) {
        falta = true;
        continue;
      }
      l.forEach(function(x) {
        var iso = y + "-" + x[0];
        if (iso >= a && iso <= b) items.push([ iso, x[1] ]);
      });
    }
    var vistos = {};
    items = items.filter(function(x) {
      return vistos[x[0]] ? false : vistos[x[0]] = 1;
    });
    var h = "";
    items.forEach(function(x) {
      var w = C.fecha(x[0]).getUTCDay(), fin = w === 0 || w === 6, on = !FER.apagados[x[0]];
      if (!fin && on) usados.push(x[0]);
      h += '<li><button type="button" class="cx-fer' + (fin ? " fin" : "") + '" data-f="' + x[0] + '" aria-pressed="' + (on && !fin) + '"' + (fin ? " disabled" : "") + '><span class="cx-caja" aria-hidden="true"></span>' + '<span class="cx-fer-f">' + fechaLarga(x[0]) + '</span><span class="cx-fer-n" data-no-traducir="">' + x[1].replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</span>" + (fin ? '<span class="cx-fer-aviso">' + T("Fin de semana: no se descuenta") + "</span>" : "") + "</button></li>";
    });
    ul.innerHTML = h;
    tit.textContent = items.length ? F("Feriados de {0} entre esas fechas", FER.nombre) : falta ? T("Sin datos de feriados para ese período.") : F("No hay feriados nacionales de {0} entre esas fechas.", FER.nombre);
    if (items.length && falta) tit.textContent += " " + T("Faltan datos de algún año.");
    cont.hidden = false;
    return usados;
  }
  var LISTA_PAIS = null;
  function cerrarLista() {
    if (LISTA_PAIS) {
      LISTA_PAIS.remove();
      LISTA_PAIS = null;
      var q = $("h-pais-q");
      if (q) q.setAttribute("aria-expanded", "false");
    }
  }
  function elegirPais(cc) {
    $("h-pais-q").value = nombrePais(cc);
    $("h-pais-x").hidden = false;
    cerrarLista();
    FER.nombre = nombrePais(cc);
    fetch("/feriados/" + cc + ".json").then(function(r) {
      if (!r.ok) throw 0;
      return r.json();
    }).then(function(j) {
      FER.cc = cc;
      FER.datos = j;
      FER.apagados = {};
      todo();
    }).catch(function() {
      FER.datos = null;
      var tit = $("h-fer-tit");
      $("h-fer-lista").hidden = false;
      $("h-fer-ul").innerHTML = "";
      tit.textContent = T("No se pudieron cargar los feriados. Probá de nuevo.");
    });
  }
  function abrirLista() {
    var q = $("h-pais-q"), v = sinTildes(q.value.trim());
    var pasar = function() {
      var cods = FER.indice.paises.map(function(c) {
        return [ c, nombrePais(c) ];
      }).filter(function(x) {
        return !v || sinTildes(x[1]).indexOf(v) > -1 || x[0].toLowerCase() === v;
      });
      cods.sort(function(x, y) {
        return x[1].localeCompare(y[1], LANG);
      });
      cerrarLista();
      var el = d.createElement("ul");
      el.id = "h-pais-lista";
      el.className = "cx-lista";
      el.setAttribute("role", "listbox");
      el.innerHTML = cods.length ? cods.map(function(x) {
        return '<li role="option" tabindex="-1" data-c="' + x[0] + '">' + x[1] + "</li>";
      }).join("") : '<li class="vacio">' + T("Sin resultados") + "</li>";
      el.style.width = q.offsetWidth + "px";
      el.addEventListener("click", function(e) {
        e.stopPropagation();
        var li = e.target.closest("li[data-c]");
        if (li) elegirPais(li.dataset.c);
      });
      d.body.appendChild(el);
      LISTA_PAIS = el;
      q.setAttribute("aria-expanded", "true");
      ubicar(el, q.getBoundingClientRect());
    };
    if (FER.indice) return pasar();
    fetch("/feriados/indice.json").then(function(r) {
      return r.json();
    }).then(function(j) {
      FER.indice = j;
      pasar();
    }).catch(function() {});
  }
  if ($("h-pais-q")) {
    var q = $("h-pais-q");
    q.addEventListener("focus", abrirLista);
    q.addEventListener("click", function(e) {
      e.stopPropagation();
      if (!LISTA_PAIS) abrirLista();
    });
    q.addEventListener("input", function() {
      $("h-pais-x").hidden = !q.value;
      abrirLista();
    });
    q.addEventListener("keydown", function(e) {
      if (e.key === "Enter" && LISTA_PAIS) {
        var p = LISTA_PAIS.querySelector("li[data-c]");
        if (p) {
          e.preventDefault();
          elegirPais(p.dataset.c);
        }
      }
      if (e.key === "ArrowDown" && LISTA_PAIS) {
        var p2 = LISTA_PAIS.querySelector("li[data-c]");
        if (p2) {
          e.preventDefault();
          p2.focus();
        }
      }
    });
    d.addEventListener("click", function() {
      cerrarLista();
    });
    d.addEventListener("keydown", function(e) {
      if (!LISTA_PAIS) return;
      if (e.key === "Escape") {
        cerrarLista();
        q.focus();
      }
      var li = d.activeElement && d.activeElement.closest && d.activeElement.closest("#h-pais-lista li");
      if (li && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
        e.preventDefault();
        var n = e.key === "ArrowDown" ? li.nextElementSibling : li.previousElementSibling;
        if (n) n.focus(); else if (e.key === "ArrowUp") q.focus();
      }
      if (li && e.key === "Enter" && li.dataset.c) {
        e.preventDefault();
        elegirPais(li.dataset.c);
      }
    });
    $("h-pais-x").addEventListener("click", function(e) {
      e.stopPropagation();
      q.value = "";
      $("h-pais-x").hidden = true;
      FER.datos = null;
      FER.cc = null;
      todo();
      q.focus();
    });
    $("h-fer-ul").addEventListener("click", function(e) {
      var b = e.target.closest("button.cx-fer");
      if (!b || b.disabled) return;
      var f = b.dataset.f;
      if (FER.apagados[f]) delete FER.apagados[f]; else FER.apagados[f] = 1;
      todo();
    });
  }
  var contado = false;
  function contarUso() {
    if (contado) return;
    contado = true;
    if (window.Signo && window.Signo.contar) window.Signo.contar({
      accion: "procesar",
      resultado: "ok"
    });
  }
  function todo() {
    d.querySelectorAll("[data-calc]").forEach(function(b) {
      var f = CALCS[b.dataset.calc];
      if (f) f();
    });
  }
  d.querySelectorAll(".cx-fecha").forEach(function(c) {
    var id = c.querySelector("input").id.replace(/-d$/, ""), v = c.dataset.hoy;
    ponerFecha(id, v === "hoy" ? hoyISO() : v);
  });
  function ubicar(el, rc) {
    var ancho = el.offsetWidth, alto = el.offsetHeight, M = 8;
    var anuncios = [].slice.call(d.querySelectorAll(".anuncio")).map(function(a) {
      return a.getBoundingClientRect();
    }).filter(function(q) {
      return q.height > 0;
    });
    function solape(l, t) {
      var n = 0;
      anuncios.forEach(function(q) {
        var w = Math.min(l + ancho, q.right) - Math.max(l, q.left), h = Math.min(t + alto, q.bottom) - Math.max(t, q.top);
        if (w > 0 && h > 0) n += w * h;
      });
      return n;
    }
    function dentro(l, t) {
      return l >= M && t >= M && l + ancho <= innerWidth - M && t + alto <= innerHeight - M;
    }
    var izq = Math.min(Math.max(M, rc.left), innerWidth - ancho - M);
    var cand = [ [ izq, rc.bottom + 6 ], [ izq, rc.top - alto - 6 ], [ rc.right + 8, rc.top ], [ rc.left - ancho - 8, rc.top ] ];
    var mejor = null;
    for (var k = 0; k < cand.length && !mejor; k++) if (dentro(cand[k][0], cand[k][1]) && solape(cand[k][0], cand[k][1]) === 0) mejor = cand[k];
    if (!mejor) {
      var m = Infinity;
      cand.forEach(function(c) {
        var l = Math.min(Math.max(M, c[0]), innerWidth - ancho - M), t = Math.min(Math.max(M, c[1]), innerHeight - alto - M), o = solape(l, t);
        if (o < m) {
          m = o;
          mejor = [ l, t ];
        }
      });
    }
    el.style.left = mejor[0] + "px";
    el.style.top = mejor[1] + "px";
  }
  var calAbierto = null;
  function cerrarCal(volver) {
    if (!calAbierto) return;
    var b = calAbierto.boton;
    calAbierto.el.remove();
    b.setAttribute("aria-expanded", "false");
    calAbierto = null;
    if (volver) b.focus();
  }
  function primerDia() {
    try {
      var l = new Intl.Locale(LANG), w = l.weekInfo || l.getWeekInfo && l.getWeekInfo();
      if (w && w.firstDay) return w.firstDay % 7;
    } catch (e) {}
    return /^(en|pt|ja|ko|hi|zh|id)/.test(LANG) ? 0 : 1;
  }
  function abrirCal(campo, id, boton) {
    cerrarCal();
    var hoy = hoyISO(), f = leerFecha(id) || hoy, vy = +f.slice(0, 4), vm = +f.slice(5, 7) - 1, sel = leerFecha(id);
    var el = d.createElement("div");
    el.className = "cx-cal";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", T("Calendario"));
    el.addEventListener("click", function(e) {
      e.stopPropagation();
    });
    function pintar() {
      var mes = new Intl.DateTimeFormat(LANG, {
        month: "long",
        timeZone: "UTC"
      }).format(new Date(Date.UTC(vy, vm, 1)));
      var ini = primerDia(), nd = new Date(Date.UTC(vy, vm + 1, 0)).getUTCDate(), blancos = (new Date(Date.UTC(vy, vm, 1)).getUTCDay() - ini + 7) % 7;
      var h = '<div class="cx-cal-cab"><button type="button" data-m="-12" aria-label="' + T("Año anterior") + '">«</button><button type="button" data-m="-1" aria-label="' + T("Mes anterior") + '">‹</button>' + '<b class="cx-cal-tit">' + mes + " " + vy + '</b><button type="button" data-m="1" aria-label="' + T("Mes siguiente") + '">›</button><button type="button" data-m="12" aria-label="' + T("Año siguiente") + '">»</button></div><div class="cx-cal-sem">';
      for (var i = 0; i < 7; i++) h += "<span>" + new Intl.DateTimeFormat(LANG, {
        weekday: "short",
        timeZone: "UTC"
      }).format(new Date(Date.UTC(2023, 0, 1 + (ini + i) % 7))) + "</span>";
      h += '</div><div class="cx-cal-dias">';
      for (var b = 0; b < blancos; b++) h += "<i></i>";
      for (var n = 1; n <= nd; n++) {
        var iso = vy + "-" + ("0" + (vm + 1)).slice(-2) + "-" + ("0" + n).slice(-2);
        h += '<button type="button" class="cx-dia' + (iso === hoy ? " hoy" : "") + (iso === sel ? " sel" : "") + '" data-f="' + iso + '">' + n + "</button>";
      }
      h += '</div><div class="cx-cal-pie"><button type="button" data-hoy="1">' + T("Hoy") + "</button></div>";
      el.innerHTML = h;
    }
    el.addEventListener("click", function(e) {
      var t = e.target.closest("button");
      if (!t) return;
      if (t.dataset.m) {
        var tot = vy * 12 + vm + +t.dataset.m;
        vy = Math.min(9999, Math.max(1e3, Math.floor(tot / 12)));
        vm = (tot % 12 + 12) % 12;
        pintar();
        return;
      }
      var iso = t.dataset.f || (t.dataset.hoy ? hoyISO() : null);
      if (iso) {
        ponerFecha(id, iso);
        cerrarCal(true);
        todo();
      }
    });
    pintar();
    d.body.appendChild(el);
    boton.setAttribute("aria-expanded", "true");
    calAbierto = {
      el: el,
      boton: boton
    };
    ubicar(el, campo.getBoundingClientRect());
    var s = el.querySelector(".cx-dia.sel") || el.querySelector(".cx-dia.hoy") || el.querySelector(".cx-dia");
    if (s) s.focus({
      preventScroll: true
    });
  }
  d.querySelectorAll(".cx-fecha").forEach(function(c) {
    var id = c.querySelector("input").id.replace(/-d$/, ""), b = c.querySelector(".cx-cal-boton");
    if (!b) return;
    b.addEventListener("click", function(e) {
      e.stopPropagation();
      if (calAbierto && calAbierto.boton === b) cerrarCal(); else abrirCal(c, id, b);
    });
  });
  d.addEventListener("click", function() {
    cerrarCal();
  });
  addEventListener("resize", function() {
    cerrarCal();
  });
  addEventListener("scroll", function() {
    cerrarCal();
  }, {
    passive: true
  });
  d.addEventListener("keydown", function(e) {
    if (e.key === "Escape") cerrarCal(true);
  });
  d.querySelectorAll(".desp").forEach(function(dp) {
    if (!dp.querySelector(".desp-boton") || !window.Signo) return;
    window.Signo.desp(dp, function() {
      contarUso();
      todo();
    });
  });
  d.addEventListener("input", function(e) {
    if (e.target.closest && e.target.closest("[data-calc]")) {
      contarUso();
      todo();
    }
  });
  var filas = $("nt-filas");
  if (filas) {
    var agregar = function(n, p) {
      var f = d.createElement("div");
      f.className = "cx-fila";
      f.innerHTML = '<input class="nt-nota" type="text" inputmode="decimal" autocomplete="off" aria-label="' + T("Nota") + '" placeholder="' + T("Nota") + '" value="' + (n || "") + '">' + '<input class="nt-peso" type="text" inputmode="decimal" autocomplete="off" aria-label="' + T("Peso (%)") + '" placeholder="' + T("Peso (%)") + '" value="' + (p || "") + '">' + '<button type="button" class="cx-quitar">' + T("Quitar") + "</button>";
      f.querySelector(".cx-quitar").addEventListener("click", function() {
        f.remove();
        todo();
      });
      filas.appendChild(f);
    };
    agregar("8", "30");
    agregar("6", "30");
    agregar("", "");
    $("nt-agregar").addEventListener("click", function() {
      agregar("", "");
      var u = filas.lastChild.querySelector("input");
      u.focus();
    });
  }
  if ($("z-ahora")) {
    $("z-ahora").addEventListener("click", function() {
      var zona = opcion("z-de") || "UTC", o = {};
      new Intl.DateTimeFormat("en-CA", {
        timeZone: zona,
        hourCycle: "h23",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit"
      }).formatToParts(new Date).forEach(function(p) {
        o[p.type] = p.value;
      });
      ponerFecha("z-f", o.year + "-" + o.month + "-" + o.day);
      $("z-h").value = o.hour + ":" + o.minute;
      todo();
    });
    $("z-inv").addEventListener("click", function() {
      var de = opcion("z-de"), a = opcion("z-a");
      d.querySelector('.desp[data-op="z-de"] [data-v="' + a + '"]').click();
      d.querySelector('.desp[data-op="z-a"] [data-v="' + de + '"]').click();
    });
  }
  if ($("u-inv")) $("u-inv").addEventListener("click", function() {
    var de = opcion("u-de"), a = opcion("u-a");
    d.querySelector('.desp[data-op="u-de"] [data-v="' + a + '"]').click();
    d.querySelector('.desp[data-op="u-a"] [data-v="' + de + '"]').click();
  });
  todo();
})();