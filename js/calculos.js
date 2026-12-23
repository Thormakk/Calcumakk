(function(raiz) {
  "use strict";
  var C = {};
  C.porcentajeDe = function(p, x) {
    return x * p / 100;
  };
  C.queporcentajeEs = function(a, b) {
    return b === 0 ? NaN : a / b * 100;
  };
  C.cambioPorcentual = function(de, a) {
    return de === 0 ? NaN : (a - de) / Math.abs(de) * 100;
  };
  C.aumentar = function(x, p) {
    return x * (1 + p / 100);
  };
  C.disminuir = function(x, p) {
    return x * (1 - p / 100);
  };
  C.descuento = function(precio, p) {
    var ahorro = precio * p / 100;
    return {
      ahorro: ahorro,
      final: precio - ahorro
    };
  };
  C.reglaDeTres = function(a, b, c) {
    return a === 0 ? NaN : b * c / a;
  };
  C.promedio = function(v) {
    if (!v.length) return NaN;
    var s = 0;
    for (var i = 0; i < v.length; i++) s += v[i];
    return s / v.length;
  };
  C.promedioPonderado = function(l) {
    var s = 0, p = 0;
    for (var i = 0; i < l.length; i++) {
      s += l[i].nota * l[i].peso;
      p += l[i].peso;
    }
    return p === 0 ? NaN : s / p;
  };
  C.notaNecesaria = function(actual, pesoHecho, objetivo, pesoRestante) {
    return pesoRestante === 0 ? NaN : (objetivo * (pesoHecho + pesoRestante) - actual * pesoHecho) / pesoRestante;
  };
  C.tasaMensual = function(tasaAnualPct, veces) {
    var n = veces || 12;
    return Math.pow(1 + tasaAnualPct / 100 / n, n / 12) - 1;
  };
  C.cuota = function(capital, tasaAnualPct, meses, veces) {
    var r = C.tasaMensual(tasaAnualPct, veces);
    if (meses <= 0) return NaN;
    var cuota = r === 0 ? capital / meses : capital * r / (1 - Math.pow(1 + r, -meses));
    return {
      cuota: cuota,
      total: cuota * meses,
      intereses: cuota * meses - capital
    };
  };
  C.interesCompuesto = function(capital, tasaAnualPct, anios, vecesPorAnio, aporteMensual) {
    var n = vecesPorAnio, r = tasaAnualPct / 100, saldo = capital, aportado = capital, mensual = aporteMensual || 0;
    var pasos = Math.round(anios * 12), serie = [], pend = 0;
    var cada = n > 12 ? 1 : Math.round(12 / n), rm = n > 12 ? Math.pow(1 + r / n, n / 12) - 1 : r / 12;
    for (var m = 1; m <= pasos; m++) {
      pend += saldo * rm;
      saldo += mensual;
      aportado += mensual;
      if (m % cada === 0) {
        saldo += pend;
        pend = 0;
      }
      if (m % 12 === 0) serie.push({
        anio: m / 12,
        saldo: saldo + pend,
        aportado: aportado
      });
    }
    saldo += pend;
    return {
      final: saldo,
      aportado: aportado,
      intereses: saldo - aportado,
      serie: serie
    };
  };
  C.propina = function(cuenta, propinaPct, personas) {
    var prop = cuenta * propinaPct / 100, total = cuenta + prop, n = Math.max(1, personas | 0);
    return {
      propina: prop,
      total: total,
      porPersona: total / n,
      propinaPorPersona: prop / n
    };
  };
  function aFecha(s) {
    var p = String(s).split("-");
    return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]));
  }
  C.fecha = aFecha;
  function sumarMeses(f, n) {
    var y = f.getUTCFullYear(), m = f.getUTCMonth() + n, d = f.getUTCDate();
    var ult = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    return new Date(Date.UTC(y, m, Math.min(d, ult)));
  }
  C.diferenciaFechas = function(d1, d2) {
    var a = aFecha(d1), b = aFecha(d2);
    if (a > b) {
      var t = a;
      a = b;
      b = t;
    }
    var dias = Math.round((b - a) / 864e5);
    var k = (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + (b.getUTCMonth() - a.getUTCMonth());
    while (k > 0 && sumarMeses(a, k) > b) k--;
    var resto = Math.round((b - sumarMeses(a, k)) / 864e5);
    return {
      anios: Math.floor(k / 12),
      meses: k % 12,
      dias: resto,
      diasTotales: dias,
      semanas: Math.floor(dias / 7),
      restoDias: dias % 7
    };
  };
  C.proximoCumple = function(nacimiento, hoy) {
    var n = aFecha(nacimiento), h = aFecha(hoy), y = h.getUTCFullYear();
    var f = new Date(Date.UTC(y, n.getUTCMonth(), n.getUTCDate()));
    if (f < h) f = new Date(Date.UTC(y + 1, n.getUTCMonth(), n.getUTCDate()));
    return Math.round((f - h) / 864e5);
  };
  C.edad = function(nacimiento, hoy) {
    var n = aFecha(nacimiento), h = aFecha(hoy);
    function cumple(y) {
      return new Date(Date.UTC(y, n.getUTCMonth(), n.getUTCDate()));
    }
    var anios = h.getUTCFullYear() - n.getUTCFullYear();
    if (cumple(n.getUTCFullYear() + anios) > h) anios--;
    var ult = cumple(n.getUTCFullYear() + anios);
    var r = C.diferenciaFechas(ult.toISOString().slice(0, 10), hoy);
    var tot = C.diferenciaFechas(nacimiento, hoy);
    return {
      anios: anios,
      meses: r.meses,
      dias: r.dias,
      diasTotales: tot.diasTotales,
      semanas: tot.semanas,
      restoDias: tot.restoDias,
      proximoCumple: C.proximoCumple(nacimiento, hoy)
    };
  };
  C.diasHabiles = function(d1, d2, feriados) {
    var a = aFecha(d1), b = aFecha(d2);
    if (a > b) {
      var t = a;
      a = b;
      b = t;
    }
    var fer = {};
    (feriados || []).forEach(function(f) {
      fer[f] = 1;
    });
    var n = 0;
    for (var d = new Date(a); d <= b; d = new Date(d.getTime() + 864e5)) {
      var w = d.getUTCDay(), s = d.toISOString().slice(0, 10);
      if (w !== 0 && w !== 6 && !fer[s]) n++;
    }
    return n;
  };
  C.sumarDias = function(d, n) {
    return new Date(aFecha(d).getTime() + n * 864e5).toISOString().slice(0, 10);
  };
  C.aMinutos = function(s) {
    var p = String(s).trim().split(":");
    return +p[0] * 60 + +(p[1] || 0);
  };
  C.deMinutos = function(m) {
    var sg = m < 0 ? "-" : "";
    m = Math.abs(Math.round(m));
    return sg + Math.floor(m / 60) + ":" + ("0" + m % 60).slice(-2);
  };
  C.horasTrabajadas = function(entrada, salida, descansoMin) {
    var a = C.aMinutos(entrada), b = C.aMinutos(salida);
    if (b < a) b += 1440;
    return b - a - (descansoMin || 0);
  };
  C.convertirZona = function(fechaHora, zonaOrigen, zonaDestino) {
    function partes(ms, zona) {
      var f = new Intl.DateTimeFormat("en-CA", {
        timeZone: zona,
        hourCycle: "h23",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit"
      });
      var o = {};
      f.formatToParts(new Date(ms)).forEach(function(p) {
        o[p.type] = p.value;
      });
      return o;
    }
    var m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(fechaHora);
    var guess = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]), ms = guess;
    for (var i = 0; i < 3; i++) {
      var p = partes(ms, zonaOrigen), loc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute);
      ms += guess - loc;
    }
    var d = partes(ms, zonaDestino);
    return {
      fecha: d.year + "-" + d.month + "-" + d.day,
      hora: d.hour + ":" + d.minute,
      instante: ms
    };
  };
  var U = {
    longitud: {
      m: 1,
      km: 1e3,
      cm: .01,
      mm: .001,
      mi: 1609.344,
      yd: .9144,
      ft: .3048,
      in: .0254
    },
    masa: {
      kg: 1,
      g: .001,
      lb: .45359237,
      oz: .028349523125,
      t: 1e3
    }
  };
  C.unidades = U;
  C.convertir = function(tipo, valor, de, a) {
    if (tipo === "temperatura") {
      var c = de === "C" ? valor : de === "F" ? (valor - 32) * 5 / 9 : valor - 273.15;
      return a === "C" ? c : a === "F" ? c * 9 / 5 + 32 : c + 273.15;
    }
    return valor * U[tipo][de] / U[tipo][a];
  };
  if (typeof module !== "undefined" && module.exports) module.exports = C; else raiz.Calcu = C;
})(typeof window !== "undefined" ? window : this);