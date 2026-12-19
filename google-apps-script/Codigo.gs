/**
 * QFDOS · Recepción de entregas y publicación de contenido
 * Química Farmacéutica II — Universidad de Granada
 *
 * Hace cuatro cosas:
 *   0. Verifica el ID token de Google y emite una sesión firmada, que es lo
 *      que acredita quién hace cada petición a partir de ahí.
 *   1. Recibe entregas del alumnado y las anota en la hoja correspondiente.
 *   2. Guarda el contenido del curso que publica el profesor, para que sus
 *      cambios los vea todo el mundo y no sólo su navegador.
 *   3. Devuelve a cada estudiante lo que él mismo ha entregado.
 *
 * ---------------------------------------------------------------------------
 * DESPLIEGUE
 * ---------------------------------------------------------------------------
 *  1. Hoja: https://docs.google.com/spreadsheets/d/1RrMzWJPFOKKH76vJh70pQw9vbiQZNOGOJH7vNaTGkso
 *  2. Extensiones → Apps Script. Pega este fichero entero y guarda.
 *  3. Configura la clave secreta fuera del código:
 *       · Icono de engranaje (⚙️ Configuración del proyecto) a la izquierda.
 *       · Sección "Propiedades de la secuencia de comandos" → "Añadir propiedad".
 *       · Nombre: CLAVE_PUBLICACION
 *       · Valor:  <tu_clave_secreta_privada>
 *     Y dos propiedades más para las sesiones (ver sección 0):
 *       · SESION_SECRETO   — una cadena aleatoria larga (≥ 32 caracteres).
 *                            La MISMA en el proyecto de Calificaciones.gs.
 *       · GOOGLE_CLIENT_ID — opcional; por defecto, el de la plataforma.
 *       · PROFESORES       — opcional; correos separados por comas.
 *     Y para los Libros 3D de acceso exclusivo docente (sección 9):
 *       · LIBRO_CLAVE_ACETILCOLINA  — clave AES-256-GCM en Base64 (32 bytes)
 *       · LIBRO_CLAVE_NORADRENALINA — clave AES-256-GCM en Base64 (32 bytes)
 *       · LIBRO_CLAVE_GABA          — clave AES-256-GCM en Base64 (32 bytes)
 *       · LIBRO_CLAVE_OPIOIDES      — clave AES-256-GCM en Base64 (32 bytes)
 *       · LIBRO_CLAVE_ANGIOTENSINA  — clave AES-256-GCM en Base64 (32 bytes) · Tema 8
 *  4. Implementar → Gestionar implementaciones (o Nueva implementación) → Editar:
 *       · Versión:             Nueva versión
 *       · Ejecutar como:       Yo
 *       · Quién tiene acceso:  CUALQUIER USUARIO
 *  5. Copia la URL /exec en .env.local (VITE_PRACTICAS_WEBAPP_URL).
 *
 * IMPORTANTE: al editar este script, guardar NO basta. Hay que crear una
 * IMPLEMENTACIÓN NUEVA, o la URL seguirá sirviendo la versión anterior.
 * ---------------------------------------------------------------------------
 */

var HOJA_ID = '1RrMzWJPFOKKH76vJh70pQw9vbiQZNOGOJH7vNaTGkso';

/**
 * Clave de publicación segura del curso.
 *
 * Para máxima seguridad y evitar exponer secretos en repositorios públicos,
 * la clave se almacena en las "Propiedades de la secuencia de comandos"
 * (Script Properties) del proyecto de Google Apps Script:
 *
 * Configuración del proyecto (icono ⚙️) → Propiedades de la secuencia de comandos
 *   Nombre: CLAVE_PUBLICACION
 *   Valor:  <tu_clave_secreta_aqui>
 *
 * Si no está definida en las propiedades, el servidor rechazará la publicación.
 */
function obtenerClavePublicacion_() {
  var props = PropertiesService.getScriptProperties();
  return (props.getProperty('CLAVE_PUBLICACION') || '').trim();
}

/** Pestaña donde vive el contenido publicado. */
var HOJA_CONTENIDO = '_Contenido';

function doGet(e)  { return manejar(e); }
function doPost(e) { return manejar(e); }

function manejar(e) {
  try {
    var p = (e && e.parameter) ? e.parameter : {};
    var accion = p.accion || '';

    if (accion === 'iniciarSesion')    return iniciarSesion(e);
    if (accion === 'renovarSesion')    return renovarSesion(p);
    if (accion === 'leerContenido')    return leerContenido();
    if (accion === 'guardarContenido') return guardarContenido(p, e);
    if (accion === 'publicarAvisosNuevos') return publicarAvisosNuevos(e);
    if (accion === 'misEntregas')      return misEntregas(p);
    if (accion === 'evaluacion')       return evaluacion(p);
    if (accion === 'guardarEvaluacion') return guardarEvaluacion(p, e);
    if (accion === 'evaluacionEspecial') return evaluacionEspecial(p);
    if (accion === 'publicarNotasEspecial') return publicarNotasEspecial(p, e);
    if (accion === 'enviarDuda')       return enviarDuda(p, e);
    if (accion === 'misDudas')         return misDudas(p);
    if (accion === 'responderDuda')    return responderDuda(p, e);
    if (accion === 'borrarDuda')       return borrarDuda(p, e);
    if (accion === 'cuaderno')         return cuaderno(p);
    if (accion === 'calificarCuaderno') return calificarCuaderno(p, e);
    if (accion === 'publicarNotasCuaderno') return publicarNotasCuaderno(p, e);
    if (accion === 'enviarRecordatorio') return enviarRecordatorio(p, e);
    if (accion === 'seguimiento')      return seguimiento(p);
    if (accion === 'iniciarSubida')    return iniciarSubida(p, e);
    if (accion === 'subirFragmento')   return subirFragmento(p, e);
    if (accion === 'materiales')       return materiales(p);
    if (accion === 'leerProgreso')     return leerProgreso(p);
    if (accion === 'guardarProgreso')  return guardarProgreso(p, e);
    if (accion === 'libroClave')       return libroClave(p, e);
    if (accion === 'temaPrivado')    return temaPrivado(cuerpoJson_(e));
    if (accion === 'examenesPrivados') return examenesPrivados(p, e);
    // Entregas por POST: los datos personales viajan en el cuerpo, no en la URL
    if (accion === 'anotarFila')       return anotarFila(cuerpoJson_(e));

    if (!p.sheetName) {
      return json({
        ok: true,
        servicio: 'QFDOS',
        version: 15,
        acciones: ['iniciarSesion', 'renovarSesion', 'leerContenido', 'guardarContenido', 'publicarAvisosNuevos', 'misEntregas', 'evaluacion', 'guardarEvaluacion', 'evaluacionEspecial', 'publicarNotasEspecial', 'enviarDuda', 'misDudas', 'responderDuda', 'borrarDuda', 'cuaderno', 'calificarCuaderno', 'publicarNotasCuaderno', 'enviarRecordatorio', 'seguimiento', 'iniciarSubida', 'subirFragmento', 'materiales', 'leerProgreso', 'guardarProgreso', 'libroClave', 'anotarFila'],
        mensaje: 'Endpoint operativo.'
      });
    }
    // Formato antiguo (GET con los campos en la URL). Se mantiene mientras
    // queden navegadores con la versión anterior de la web en caché; retirar
    // cuando todos hayan actualizado.
    return anotarFila(p);
  } catch (err) {
    return json({ ok: false, error: String(err) });
  }
}

/**
 * Cuerpo JSON de un POST enviado como text/plain (sin preflight CORS).
 * Solo se aceptan valores de texto o número, como en un formulario.
 */
function cuerpoJson_(e) {
  var d;
  try { d = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (err) { d = {}; }
  var p = {};
  Object.keys(d || {}).forEach(function (k) {
    var v = d[k];
    if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') p[k] = String(v);
  });
  return p;
}

/* ------------------------------------------------------------------ */
/* 0. Identidad y sesiones                                             */
/* ------------------------------------------------------------------ */

/**
 * Por qué una sesión propia y no el ID token de Google directamente
 * -----------------------------------------------------------------
 * El ID token caduca a la hora. Un alumno que entra, rellena el cuaderno
 * durante la práctica y envía hora y media después se encontraría con un
 * rechazo y, en el peor caso, perdería lo escrito. Así que el token de Google
 * se verifica UNA vez, al iniciar sesión, y a cambio se emite una sesión
 * firmada con SESION_SECRETO que dura 30 días y se renueva sola mientras se
 * use la plataforma.
 *
 * Calificaciones.gs es otro proyecto y otro despliegue: verifica la misma
 * sesión con el mismo secreto, así que SESION_SECRETO tiene que coincidir en
 * los dos.
 *
 * Formato: base64url(JSON) + '.' + base64url(HMAC-SHA256(JSON)).
 * El JSON lleva { e: correo, r: rol, i: institucional, x: caducidad (s) }.
 */

var CLIENT_ID_POR_DEFECTO = '161581301082-q9o3bm5gtqrp5h2rs59h67bjaafhejot.apps.googleusercontent.com';
var PROFESORES_POR_DEFECTO = ['juandiaz@ugr.es', 'juandiaz@go.ugr.es', 'jjdiaz@ugr.es', 'jjdiaz@go.ugr.es'];
var DOMINIOS_UGR = ['@correo.ugr.es', '@ugr.es', '@go.ugr.es'];
var DOMINIOS_PERSONALES = ['@gmail.com', '@googlemail.com'];
var DURACION_SESION_S = 30 * 24 * 3600;

function propiedad_(nombre) {
  return (PropertiesService.getScriptProperties().getProperty(nombre) || '').trim();
}

function terminaEn_(correo, dominios) {
  return dominios.some(function (d) { return correo.slice(-d.length) === d; });
}

function listaProfesores_() {
  var p = propiedad_('PROFESORES');
  if (!p) return PROFESORES_POR_DEFECTO;
  return p.split(',').map(function (c) { return c.trim().toLowerCase(); }).filter(String);
}

function firmar_(texto) {
  var secreto = propiedad_('SESION_SECRETO');
  if (secreto.length < 32) throw new Error('SESION_SECRETO no está configurado (mínimo 32 caracteres).');
  return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(texto, secreto)).replace(/=+$/, '');
}

function emitirSesion_(correo, institucional) {
  // El rol de profesor exige cuenta institucional, igual que en el cliente
  var rol = (institucional && listaProfesores_().indexOf(correo) !== -1) ? 'profesor' : 'estudiante';
  var caduca = Math.floor(Date.now() / 1000) + DURACION_SESION_S;
  var cuerpo = JSON.stringify({ e: correo, r: rol, i: institucional, x: caduca });
  var cuerpo64 = Utilities.base64EncodeWebSafe(cuerpo, Utilities.Charset.UTF_8).replace(/=+$/, '');
  return {
    ok: true,
    sesion: cuerpo64 + '.' + firmar_(cuerpo64),
    email: correo,
    rol: rol,
    institucional: institucional,
    caduca: caduca
  };
}

/**
 * Devuelve { e, r, i, x } si la sesión es auténtica y está vigente, o null.
 * Nunca lanza: una sesión mal formada es simplemente una sesión inválida.
 */
function verificarSesion_(sesion) {
  try {
    var partes = String(sesion || '').split('.');
    if (partes.length !== 2) return null;
    if (firmar_(partes[0]) !== partes[1]) return null;
    var relleno = partes[0] + '===='.slice(0, (4 - partes[0].length % 4) % 4);
    var datos = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(relleno)).getDataAsString('UTF-8'));
    if (!datos.e || !datos.x || datos.x < Math.floor(Date.now() / 1000)) return null;
    return datos;
  } catch (err) {
    return null;
  }
}

function sesionInvalida_() {
  return json({ ok: false, codigo: 'sesion_invalida', error: 'Sesión caducada o no válida. Vuelve a iniciar sesión.' });
}

/**
 * Recibe por POST { idToken } y lo comprueba contra Google: firma (lo hace
 * tokeninfo), destinatario (aud = nuestro Client ID), emisor, caducidad y
 * correo verificado. El correo sale del token, nunca de un parámetro.
 */
function iniciarSesion(e) {
  var cuerpo = {};
  try { cuerpo = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (err) { cuerpo = {}; }
  var idToken = String(cuerpo.idToken || '');
  if (!idToken) return json({ ok: false, codigo: 'token_invalido', error: 'Falta el token de Google.' });

  var resp = UrlFetchApp.fetch(
    'https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(idToken),
    { muteHttpExceptions: true }
  );
  if (resp.getResponseCode() !== 200) {
    return json({ ok: false, codigo: 'token_invalido', error: 'Google no reconoce el token.' });
  }

  var info = JSON.parse(resp.getContentText());
  var clientId = propiedad_('GOOGLE_CLIENT_ID') || CLIENT_ID_POR_DEFECTO;
  var emisorOk = info.iss === 'accounts.google.com' || info.iss === 'https://accounts.google.com';
  var vigente = Number(info.exp) > Math.floor(Date.now() / 1000);
  var verificado = info.email_verified === true || info.email_verified === 'true';

  if (info.aud !== clientId || !emisorOk || !vigente || !verificado) {
    return json({ ok: false, codigo: 'token_invalido', error: 'El token de Google no es válido para esta plataforma.' });
  }

  var correo = String(info.email || '').toLowerCase().trim();
  var institucional = terminaEn_(correo, DOMINIOS_UGR);
  if (!institucional && !terminaEn_(correo, DOMINIOS_PERSONALES)) {
    return json({ ok: false, codigo: 'dominio_no_admitido', error: 'Cuenta no admitida: ' + correo });
  }

  return json(emitirSesion_(correo, institucional));
}

/** Cambia una sesión vigente por otra nueva, sin volver a pasar por Google. */
function renovarSesion(p) {
  var s = verificarSesion_(p.sesion);
  if (!s) return sesionInvalida_();
  return json(emitirSesion_(s.e, s.i === true));
}

/* ------------------------------------------------------------------ */
/* 1. Entregas                                                         */
/* ------------------------------------------------------------------ */

/**
 * Pestañas que admiten entregas. Cualquier otra se rechaza: antes se aceptaba
 * cualquier nombre (incluida `_Contenido`, que es el temario publicado) y
 * cualquier `sheetId`, así que el endpoint servía para escribir donde fuera.
 */
var HOJAS_ENTREGA = ['Cuaderno de parejas', 'normas de seguridad', 'Material', 'Opiniones'];

/** Pestañas que reciben filas pero no son entregas: no salen en «Mis entregas». */
var HOJAS_NO_ENTREGA = ['Opiniones'];

/**
 * Columnas con la nota del profesorado en «Cuaderno de parejas». Se descartan
 * del formulario (un alumno no puede escribirlas mandando el campo a mano) y
 * no se devuelven a los estudiantes en `misEntregas`.
 */
var CAMPOS_NOTA = ['notaProfesor', 'comentarioProfesor', 'calificadoEn'];

/** Campos que se descartan del formulario; `cuentaVerificada` la pone el servidor. */
var CAMPOS_RESERVADOS = ['sheetId', 'sheetName', 'callback', 'accion', 'sesion', 'cuentaVerificada', 'recibidoEn']
  .concat(CAMPOS_NOTA);

var MAX_CAMPOS = 80;
var MAX_LONGITUD = 20000;

/**
 * Sheets interpreta como fórmula un texto que empiece por =, + o @ (y por -
 * si no es un número). Un apóstrofo delante lo deja como texto literal.
 */
function textoSeguro_(v) {
  var t = String(v).slice(0, MAX_LONGITUD);
  if (/^[=+@]/.test(t) || (/^-/.test(t) && isNaN(Number(t)))) return "'" + t;
  return t;
}

function anotarFila(p) {
  var s = verificarSesion_(p.sesion);
  if (!s) return sesionInvalida_();

  if (HOJAS_ENTREGA.indexOf(p.sheetName) === -1) {
    return json({ ok: false, codigo: 'hoja_no_admitida', error: 'Hoja no admitida: ' + p.sheetName });
  }

  var claves = Object.keys(p).filter(function (k) { return CAMPOS_RESERVADOS.indexOf(k) === -1; });
  if (claves.length > MAX_CAMPOS) return json({ ok: false, error: 'Demasiados campos.' });

  var datos = {};
  for (var n = 0; n < claves.length; n++) {
    var k = claves[n];
    if (!/^[A-Za-z][A-Za-z0-9_]{0,59}$/.test(k)) return json({ ok: false, error: 'Campo no válido: ' + k });
    datos[k] = textoSeguro_(p[k]);
  }

  // La identidad la acredita la sesión, no lo que se teclee en el formulario.
  // En las hojas individuales el alumno sólo puede firmar con su propia cuenta;
  // en el cuaderno de parejas email1/email2 se conservan (el compañero puede
  // ser otro), pero `cuentaVerificada` deja constancia de quién envió.
  if (s.r !== 'profesor' && datos.email !== undefined) datos.email = s.e;
  if (datos.cuentaDeEnvio !== undefined) datos.cuentaDeEnvio = s.e;
  datos.cuentaVerificada = s.e;
  datos.recibidoEn = new Date();

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var libro = SpreadsheetApp.openById(HOJA_ID);
    var hoja = libro.getSheetByName(p.sheetName) || libro.insertSheet(p.sheetName);

    var cabeceras = leerCabeceras(hoja);
    Object.keys(datos).forEach(function (c) {
      if (cabeceras.indexOf(c) === -1) cabeceras.push(c);
    });
    hoja.getRange(1, 1, 1, cabeceras.length).setValues([cabeceras]).setFontWeight('bold');
    hoja.setFrozenRows(1);

    hoja.appendRow(cabeceras.map(function (c) {
      return datos[c] !== undefined ? datos[c] : '';
    }));

    return json({
      ok: true,
      hoja: p.sheetName,
      fila: hoja.getLastRow(),
      recibidoEn: datos.recibidoEn.toISOString()
    });
  } finally {
    lock.releaseLock();
  }
}

/* ------------------------------------------------------------------ */
/* 2. Contenido del curso                                              */
/* ------------------------------------------------------------------ */

/**
 * El contenido se guarda por trozos porque una celda admite 50 000
 * caracteres y el temario completo los supera con holgura.
 */
function guardarContenido(p, e) {
  var s = verificarSesion_(p.sesion);
  if (!s) return sesionInvalida_();
  if (s.r !== 'profesor') return json({ ok: false, error: 'Sólo el profesorado puede publicar.' });

  var claveEsperada = obtenerClavePublicacion_();
  if (!claveEsperada) {
    return json({ ok: false, error: 'La clave de publicación no está configurada en Script Properties de Apps Script.' });
  }

  if (!p.clave || String(p.clave).trim() !== claveEsperada) {
    return json({ ok: false, error: 'Clave de publicación incorrecta.' });
  }

  // El contenido llega por POST: en la URL no cabría
  var cuerpo = (e && e.postData && e.postData.contents) ? e.postData.contents : (p.datos || '');
  if (!cuerpo) return json({ ok: false, error: 'No se recibió contenido.' });

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var libro = SpreadsheetApp.openById(HOJA_ID);
    var hoja = libro.getSheetByName(HOJA_CONTENIDO);
    if (hoja) { libro.deleteSheet(hoja); }
    hoja = libro.insertSheet(HOJA_CONTENIDO);
    hoja.hideSheet();

    hoja.getRange(1, 1, 1, 3)
        .setValues([['trozo', 'contenido', 'publicadoEn']])
        .setFontWeight('bold');

    var filas = trocearContenido_(cuerpo, new Date());
    hoja.getRange(2, 1, filas.length, 3).setValues(filas);
    SpreadsheetApp.flush();
    return json({ ok: true, trozos: filas.length, bytes: cuerpo.length });
  } finally {
    lock.releaseLock();
  }
}

function trocearContenido_(cuerpo, fecha, textoSeguro) {
  var TAM = 45000;
  var filas = [];
  for (var inicio = 0; inicio < cuerpo.length;) {
    var fin = Math.min(inicio + TAM, cuerpo.length);
    if (textoSeguro && fin < cuerpo.length) {
      // setValues trata una celda que empieza por = como fórmula. No se cambia
      // el JSON: se mueve el límite y tampoco se parte un par UTF-16.
      while (fin > inicio && (/^[='+-]$/.test(cuerpo.charAt(fin)) || /[\uDC00-\uDFFF]/.test(cuerpo.charAt(fin)))) fin--;
      if (fin === inicio) return null;
    }
    filas.push([filas.length, cuerpo.slice(inicio, fin), filas.length === 0 ? fecha : '']);
    inicio = fin;
  }
  return filas;
}

function leerFilasContenido_(hoja) {
  var filas = hoja.getRange(2, 1, hoja.getLastRow() - 1, 3).getValues();
  filas.sort(function (a, b) { return a[0] - b[0]; });
  return { texto: filas.map(function (f) { return f[1]; }).join(''), fecha: filas[0][2] };
}

function leerContenido() {
  var libro = SpreadsheetApp.openById(HOJA_ID);
  var hoja = libro.getSheetByName(HOJA_CONTENIDO);
  if (!hoja || hoja.getLastRow() < 2) return json({ ok: true, vacio: true });
  var datos = leerFilasContenido_(hoja);
  try {
    return json({
      ok: true,
      vacio: false,
      publicadoEn: datos.fecha ? new Date(datos.fecha).toISOString() : '',
      contenido: JSON.parse(datos.texto)
    });
  } catch (err) {
    return json({ ok: false, error: 'El contenido guardado no es JSON válido.' });
  }
}

// Añade solo los nuevos avisos seleccionados. Nunca usa un temario del cliente.
function publicarAvisosNuevos(e) {
  var crudo = e && e.postData && e.postData.contents;
  if (typeof crudo !== 'string' || !crudo || crudo.length > 8000000) {
    return json({ ok: false, error: 'Falta el lote de avisos o supera el límite de tamaño.' });
  }
  var d;
  try { d = JSON.parse(crudo); } catch (err) { return json({ ok: false, error: 'Lote de avisos inválido.' }); }
  if (!d || typeof d !== 'object' || Array.isArray(d)) return json({ ok: false, error: 'Lote de avisos inválido.' });
  var s = verificarSesion_(typeof d.sesion === 'string' ? d.sesion : '');
  if (!s) return sesionInvalida_();
  if (s.r !== 'profesor') return json({ ok: false, error: 'Sólo el profesorado puede publicar.' });
  var claveEsperada = obtenerClavePublicacion_();
  if (!claveEsperada || typeof d.clave !== 'string' || d.clave.trim() !== claveEsperada) {
    return json({ ok: false, error: 'La clave de publicación falta o es incorrecta.' });
  }
  var permitidos = ['sesion', 'clave', 'avisos'];
  if (Object.keys(d).some(function (k) { return permitidos.indexOf(k) < 0; }) ||
      !Array.isArray(d.avisos) || !d.avisos.length || d.avisos.length > 10 ||
      !d.avisos.every(avisoNuevoValido_)) return json({ ok: false, error: 'El lote sólo admite de 1 a 10 avisos nuevos válidos.' });

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var hoja = SpreadsheetApp.openById(HOJA_ID).getSheetByName(HOJA_CONTENIDO);
    if (!hoja || hoja.getLastRow() < 2) return json({ ok: false, error: 'No hay una copia publicada a la que añadir avisos.' });
    var previas = hoja.getLastRow() - 1;
    var datos = leerFilasContenido_(hoja);
    var original;
    try { original = JSON.parse(datos.texto); } catch (err) { return json({ ok: false, error: 'La copia publicada no es válida.' }); }
    if (!original || !Array.isArray(original.announcements) || !Array.isArray(original.topics) ||
        !Array.isArray(original.glossary) || !Array.isArray(original.resourceLinks) ||
        !original.announcements.every(function (a) { return a && typeof a.id === 'string' && typeof a.title === 'string'; })) {
      return json({ ok: false, error: 'La copia publicada no tiene el formato esperado.' });
    }
    var vistos = [];
    var nuevos = [];
    for (var i = 0; i < d.avisos.length; i++) {
      var aviso = d.avisos[i];
      if (vistos.indexOf(aviso.id) >= 0) return json({ ok: false, error: 'El lote contiene avisos repetidos.' });
      vistos.push(aviso.id);
      var anterior = original.announcements.find(function (a) { return a.id === aviso.id; });
      if (anterior) {
        var campos = Object.keys(anterior);
        if (campos.length !== Object.keys(aviso).length || campos.some(function (k) { return anterior[k] !== aviso[k]; })) {
          return json({ ok: false, error: 'Un aviso fue publicado con otro contenido. No se guardó este lote.' });
        }
        continue; // Si se perdió la primera respuesta, repetir el mismo lote no lo duplica.
      }
      var titulo = aviso.title.trim().toLowerCase();
      if (original.announcements.concat(nuevos).some(function (a) { return a.title.trim().toLowerCase() === titulo; })) {
        return json({ ok: false, error: 'Ya existe un aviso con el mismo titular. No se guardó este lote.' });
      }
      nuevos.push(aviso);
    }
    if (nuevos.length) {
      original.announcements = nuevos.concat(original.announcements);
      // Conservar literalmente la fecha de publicación del temario y los otros campos.
      // Las filas se reescriben en una única operación, sin borrar la hoja activa.
      var filas = trocearContenido_(JSON.stringify(original), datos.fecha, true);
      if (!filas) return json({ ok: false, error: 'No se pudo dividir el contenido sin modificarlo. No se publicó ningún aviso.' });
      if (filas.length + 1 > hoja.getMaxRows()) hoja.insertRowsAfter(hoja.getMaxRows(), filas.length + 1 - hoja.getMaxRows());
      while (filas.length < previas) filas.push(['', '', '']);
      hoja.getRange(2, 1, filas.length, 3).setValues(filas);
      SpreadsheetApp.flush();
    }
    return json({ ok: true, publicados: vistos, anadidos: nuevos.length });
  } finally {
    lock.releaseLock();
  }
}

function avisoNuevoValido_(a) {
  if (!a || typeof a !== 'object' || Array.isArray(a) || !/^ann_\d{13}$/.test(a.id || '') ||
      !['normal', 'alta'].includes(a.priority) ||
      (a.imageFit !== undefined && (a.imageFit !== 'contain' || !a.imageUrl))) return false;
  var limites = { id: 17, title: 300, content: 20000, date: 100, priority: 10,
    imageUrl: 7000000, imageFit: 7, imageCaption: 500, pdfUrl: 4000, pdfName: 300,
    audioUrl: 4000, audioName: 300, videoUrl: 4000, linkUrl: 4000, linkLabel: 300 };
  if (!['title', 'content', 'date'].every(function (k) { return typeof a[k] === 'string' && a[k].trim(); })) return false;
  return Object.keys(a).every(function (k) {
    if (!Object.prototype.hasOwnProperty.call(limites, k) || typeof a[k] !== 'string' || a[k].length > limites[k]) return false;
    if (!/Url$/.test(k)) return true;
    if (k === 'imageUrl' && /^data:image\/(?:jpeg|png|webp|gif);base64,[A-Za-z0-9+/]+={0,2}$/.test(a[k])) return true;
    // Enlaces HTTPS o recursos relativos del propio sitio, no otros esquemas ni URL de protocolo relativo.
    return /^https:\/\/[^\s\\]+$/i.test(a[k]) || /^[A-Za-z0-9][A-Za-z0-9_./-]*$/.test(a[k]);
  });
}

/* ------------------------------------------------------------------ */
/* 3. Entregas de un estudiante                                        */
/* ------------------------------------------------------------------ */

/**
 * Devuelve las filas en las que aparece el correo de la sesión, mirando en
 * cualquier columna de correo. El correo sale de la sesión verificada, no de
 * un parámetro: antes bastaba con pedir `email=<compañero>` para leer sus
 * entregas. El profesorado sí puede consultar el de cualquier estudiante.
 */
function misEntregas(p) {
  var s = verificarSesion_(p.sesion);
  if (!s) return sesionInvalida_();

  var correo = s.e;
  if (s.r === 'profesor' && p.email) correo = String(p.email).trim().toLowerCase();

  var libro = SpreadsheetApp.openById(HOJA_ID);
  var resultado = [];
  var notasPublicas = notasCuadernoPublicadas_();

  libro.getSheets().forEach(function (hoja) {
    var nombre = hoja.getName();
    if (nombre.charAt(0) === '_') return;          // hojas internas
    if (HOJAS_NO_ENTREGA.indexOf(nombre) !== -1) return; // feedback, no entregas
    if (hoja.getLastRow() < 2) return;

    var datos = hoja.getDataRange().getValues();
    var cabeceras = datos[0];

    var columnasCorreo = [];
    cabeceras.forEach(function (c, i) {
      if (/email|correo|cuenta/i.test(String(c))) columnasCorreo.push(i);
    });
    if (!columnasCorreo.length) return;

    for (var f = 1; f < datos.length; f++) {
      var coincide = columnasCorreo.some(function (i) {
        return String(datos[f][i]).trim().toLowerCase() === correo;
      });
      if (!coincide) continue;

      var fila = {};
      cabeceras.forEach(function (c, i) {
        if (c === '') return;
        if (s.r !== 'profesor' && CAMPOS_NOTA.indexOf(String(c)) !== -1) {
          // La nota del cuaderno solo se muestra al alumnado si el profesor la ha publicado
          if (!(notasPublicas && nombre === HOJA_CUADERNO)) return;
        }
        var v = datos[f][i];
        fila[String(c)] = (v instanceof Date) ? v.toISOString() : String(v);
      });
      resultado.push({ hoja: nombre, fila: f + 1, datos: fila });
    }
  });

  resultado.sort(function (a, b) {
    return String(b.datos.recibidoEn || '').localeCompare(String(a.datos.recibidoEn || ''));
  });

  return json({ ok: true, email: correo, total: resultado.length, entregas: resultado, notasPublicadas: notasPublicas });
}

/* ------------------------------------------------------------------ */
/* 4. Matriz de evaluación                                             */
/* ------------------------------------------------------------------ */

/**
 * Hoja de evaluación continua (examen final, parcial, prácticas, trabajos).
 * Antes el navegador la descargaba entera como CSV público y filtraba después,
 * así que cualquier alumno tenía las notas de toda la clase. Ahora la hoja
 * es privada y la lee este script, que corre con la cuenta del profesor:
 *   · profesor   → todas las filas
 *   · estudiante → sólo la fila cuyo correo coincide con el de su sesión
 * Se puede cambiar de hoja con la propiedad EVALUACION_HOJA_ID.
 */

/* ------------------------------------------------------------------ */
/* Cuentas vinculadas (alias)                                          */
/* ------------------------------------------------------------------ */

/**
 * Un mismo estudiante puede entrar con su Gmail y con su cuenta UGR. La
 * pestaña `_Alias` del libro de evaluación (privada, solo la edita el
 * profesorado) vincula esas cuentas: columna A, cuenta principal;
 * columna B, cuenta vinculada; una fila por vínculo confirmado.
 * Aquí solo se lee. Si la pestaña no existe o no se puede leer, todo
 * sigue como antes: cada correo ve únicamente lo suyo.
 *
 * El rol (profesor/estudiante) NO se toca aquí: sale de la sesión, en
 * iniciarSesion. Esto solo decide qué filas de la evaluación se devuelven.
 */
var ALIAS_LIBRO_ID = '1gbbet7PZavZQKffB3d7BUs3nhbg9dMJy4ZYGoh3q9yQ';
var ALIAS_HOJA = '_Alias';
var ALIAS_MAX_GRUPO = 5;
// Cuentas personales del profesorado: tampoco se vinculan aunque no estén en
// la lista PROFESORES (que solo lleva las institucionales).
var CUENTAS_NO_VINCULABLES = ['jjdmochon@gmail.com', 'jjdugr@gmail.com', 'jjduni@gmail.com', 'juan@destinagenomics.com', 'juanjose.diaz@genyo.es'];

/** [correos vinculados a `email`, él incluido]. Falla en cerrado: solo él. */
function correosVinculados_(email) {
  var norm = String(email || '').toLowerCase().trim();
  if (!norm) return [];
  var grupo = [norm];
  try {
    var id = (propiedad_('ALIAS_LIBRO_ID') || '').trim() || ALIAS_LIBRO_ID;
    var hoja = SpreadsheetApp.openById(id).getSheetByName(ALIAS_HOJA);
    if (!hoja || hoja.getLastRow() < 2) return grupo;
    var filas = hoja.getRange(2, 1, hoja.getLastRow() - 1, 2).getValues();

    // Reglas de saneado de la tabla, pensadas para que un dato mal metido
    // NUNCA una historiales de dos personas distintas:
    var profes = {};
    CUENTAS_NO_VINCULABLES.forEach(function (c) { profes[c] = true; });
    listaProfesores_().forEach(function (p) { profes[p] = true; });
    var pares = [];
    var vistos = {};
    for (var i = 0; i < filas.length; i++) {
      var a = String(filas[i][0] || '').toLowerCase().trim();
      var b = String(filas[i][1] || '').toLowerCase().trim();
      if (a.indexOf('@') <= 0 || b.indexOf('@') <= 0 || a === b) continue;
      // 1. Una cuenta docente no se vincula jamás: fuera la fila entera.
      if (profes[a] || profes[b]) continue;
      var clave = a + '\n' + b;
      if (vistos[clave]) continue; // fila duplicada exacta: cuenta una vez
      vistos[clave] = true;
      pares.push([a, b]);
    }
    // 2. Direcciones ambiguas: una misma cuenta vinculada (columna B) en dos
    //    filas distintas, o una cuenta que aparece como principal en una fila
    //    y como vinculada en otra. Cualquiera de las dos señales invalida
    //    todos los pares que la tocan: podrían unir dos alumnos.
    var enA = {}, enB = {}, repetidaB = {};
    for (var p = 0; p < pares.length; p++) {
      enA[pares[p][0]] = true;
      if (enB[pares[p][1]]) repetidaB[pares[p][1]] = true;
      enB[pares[p][1]] = true;
    }
    var validos = [];
    for (var q = 0; q < pares.length; q++) {
      var pa = pares[q][0], pb = pares[q][1];
      if (repetidaB[pb]) continue;   // la vinculada cuelga de dos principales
      if (enB[pa]) continue;         // la principal es vinculada en otra fila
      if (enA[pb]) continue;         // la vinculada es principal en otra fila
      validos.push([pa, pb]);
    }
    // Con esas reglas cada grupo es una estrella: una principal con sus
    // vinculadas. La expansión queda por seguridad, con tope.
    var cambio = true, vueltas = 0;
    while (cambio && vueltas < 10) {
      cambio = false; vueltas++;
      for (var r = 0; r < validos.length; r++) {
        var tieneA = grupo.indexOf(validos[r][0]) !== -1;
        var tieneB = grupo.indexOf(validos[r][1]) !== -1;
        if (tieneA !== tieneB) {
          grupo.push(tieneA ? validos[r][1] : validos[r][0]);
          cambio = true;
        }
      }
    }
    // 3. Tope de grupo: un grupo anómalo no mezcla historiales.
    if (grupo.length > ALIAS_MAX_GRUPO) return [norm];
  } catch (err) {
    return [norm];
  }
  return grupo;
}

var EVALUACION_HOJA_ID = '1gbbet7PZavZQKffB3d7BUs3nhbg9dMJy4ZYGoh3q9yQ';

function evaluacion(p) {
  var s = verificarSesion_(p.sesion);
  if (!s) return sesionInvalida_();

  var hoja = SpreadsheetApp.openById(propiedad_('EVALUACION_HOJA_ID') || EVALUACION_HOJA_ID).getSheets()[0];
  var datos = hoja.getDataRange().getValues();
  if (datos.length < 1) return json({ ok: true, cabeceras: [], filas: [] });

  var cabeceras = datos[0].map(String);
  var colCorreo = -1;
  for (var c = 0; c < cabeceras.length; c++) {
    if (/email|correo/i.test(cabeceras[c])) { colCorreo = c; break; }
  }

  var texto = function (v) { return (v instanceof Date) ? v.toISOString() : String(v); };
  var filas = datos.slice(1)
    .filter(function (f) { return f.some(function (v) { return String(v).trim() !== ''; }); })
    .map(function (f) { return f.map(texto); });

  if (s.r !== 'profesor') {
    // Sin columna de correo no hay forma de saber qué fila es suya: nada.
    // Con cuentas vinculadas (`_Alias`) vale cualquiera de las suyas.
    var vinculados = correosVinculados_(s.e);
    filas = colCorreo === -1 ? [] : filas.filter(function (f) {
      return vinculados.indexOf(String(f[colCorreo]).trim().toLowerCase()) !== -1;
    });
  }

  return json({ ok: true, cabeceras: cabeceras, filas: filas });
}

/**
 * Localiza las columnas de nota con las mismas reglas que usa el cliente al
 * leer (EvaluationSection), para que lo que se escribe sea lo que se lee.
 * Devuelve índices base 0, o -1 si no existe.
 */
function columnasEvaluacion_(cabeceras) {
  var h = cabeceras.map(function (c) { return String(c).toLowerCase(); });
  var buscar = function (fn) { for (var i = 0; i < h.length; i++) if (fn(h[i])) return i; return -1; };
  var tiene = function (t, trozos) { return trozos.some(function (x) { return t.indexOf(x) !== -1; }); };
  return {
    correo:   buscar(function (t) { return tiene(t, ['email', 'correo', 'ugr']); }),
    nombre:   buscar(function (t) { return tiene(t, ['nombre', 'alumno', 'estudiante']); }),
    final:    buscar(function (t) { return tiene(t, ['final', '70']) && t.indexOf('parcial') === -1; }),
    parcial:  buscar(function (t) { return tiene(t, ['parcial', '20']); }),
    practicas: buscar(function (t) { return tiene(t, ['lab', 'práct', 'pract', '5%']); }),
    trabajos: buscar(function (t) { return tiene(t, ['trabaj', 'semin', 'proyect']) && t.indexOf('lab') === -1; })
  };
}

/**
 * Escribe las notas de un estudiante en la hoja de evaluación. Sólo
 * profesorado. Recibe por POST { email, nombre?, examenFinal, parcial,
 * practicas, trabajos } (notas de 0 a 10). Si el correo ya figura se
 * actualiza su fila; si no, se añade una nueva.
 */
function guardarEvaluacion(p, e) {
  var s = verificarSesion_(p.sesion);
  if (!s) return sesionInvalida_();
  if (s.r !== 'profesor') return json({ ok: false, error: 'Sólo el profesorado puede modificar la evaluación.' });

  var d;
  try { d = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (err) { d = {}; }

  var correo = String(d.email || '').trim().toLowerCase();
  if (!correo || correo.indexOf('@') === -1) return json({ ok: false, error: 'Falta un correo válido.' });

  var notas = {};
  var campos = ['examenFinal', 'parcial', 'practicas', 'trabajos'];
  for (var n = 0; n < campos.length; n++) {
    var v = Number(d[campos[n]]);
    if (isNaN(v) || v < 0 || v > 10) return json({ ok: false, error: 'Nota fuera de rango (0–10): ' + campos[n] });
    notas[campos[n]] = Math.round(v * 100) / 100;
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var hoja = SpreadsheetApp.openById(propiedad_('EVALUACION_HOJA_ID') || EVALUACION_HOJA_ID).getSheets()[0];
    var datos = hoja.getDataRange().getValues();
    var col = columnasEvaluacion_(datos[0] || []);

    var faltan = [];
    if (col.correo === -1) faltan.push('correo');
    if (col.final === -1) faltan.push('examen final');
    if (col.parcial === -1) faltan.push('examen parcial');
    if (col.practicas === -1) faltan.push('prácticas');
    if (col.trabajos === -1) faltan.push('trabajos');
    if (faltan.length) return json({ ok: false, error: 'La hoja de evaluación no tiene columna de: ' + faltan.join(', ') + '.' });

    var fila = -1;
    for (var f = 1; f < datos.length; f++) {
      if (String(datos[f][col.correo]).trim().toLowerCase() === correo) { fila = f + 1; break; }
    }

    var ancho = datos[0].length;
    var nueva = fila === -1;
    var valores;
    if (nueva) {
      valores = [];
      for (var i = 0; i < ancho; i++) valores.push('');
      valores[col.correo] = correo;
      if (col.nombre !== -1) valores[col.nombre] = textoSeguro_(d.nombre || '');
    } else {
      valores = hoja.getRange(fila, 1, 1, ancho).getValues()[0];
    }
    valores[col.final] = notas.examenFinal;
    valores[col.parcial] = notas.parcial;
    valores[col.practicas] = notas.practicas;
    valores[col.trabajos] = notas.trabajos;

    if (nueva) {
      hoja.appendRow(valores);
      fila = hoja.getLastRow();
    } else {
      hoja.getRange(fila, 1, 1, ancho).setValues([valores]);
    }
    return json({ ok: true, fila: fila, nueva: nueva });
  } finally {
    lock.releaseLock();
  }
}

/* ------------------------------------------------------------------ */
/* 4b. Exámenes corregidos con lector OMR: nota y corrección           */
/*     (convocatoria especial y examen parcial)                        */
/* ------------------------------------------------------------------ */

/**
 * Las hojas de respuestas se leen en local (leer_omr.py) y sus resultados
 * viven en dos pestañas de la hoja de evaluación por examen:
 *   · la de resultados — una fila por alumno: correo, modelo, aciertos,
 *     errores, blancos, nota y respuestas (una letra A–D por pregunta; «-» si
 *     se dejó en blanco; «*» si hubo marca doble, que se cuenta como en blanco).
 *     Si lleva una columna «codigo» (las 4 últimas cifras del DNI con las que
 *     se cruzó la hoja) y/o una columna «aviso», se usan para el control de
 *     ambigüedad (ver más abajo).
 *   · la de claves — la clave y la justificación de cada pregunta de cada
 *     modelo: modelo, n, clave, tema, enunciado, correcta, justificacion.
 *     Empieza por «_» para que quede fuera de lo que barren otras acciones.
 *
 * Cada examen es una entrada de CONVOCATORIAS_ y se pide con el parámetro
 * `conv` (por defecto «especial», que es lo que mandaban las versiones
 * anteriores). Un `conv` desconocido se rechaza: la lista blanca es lo único
 * que decide qué pestañas se leen.
 *
 * Privacidad (se aplica en el servidor; el navegador nunca recibe de más):
 *   · Antes de publicar el examen (propiedad de cada entrada = '1'), el
 *     alumnado no recibe nada, ni siquiera su propia nota. Cada examen se
 *     publica por separado y por defecto está oculto.
 *   · El alumno recibe SOLO su fila —se busca con el correo de la sesión
 *     firmada, nunca con un parámetro— y las claves de SU modelo.
 *   · Una fila ambigua (código repetido entre filas con examen, o columna
 *     «aviso» rellena) no se enseña a nadie del alumnado: dos alumnos con las
 *     mismas 4 últimas cifras recibirían la misma hoja. El profesor la ve
 *     marcada y la resuelve a mano en la hoja.
 *   · El profesor recibe la lista y, por correo, la vista de un alumno; nunca
 *     las respuestas de todos a la vez. No se devuelve el DNI ni el código.
 */
var CONVOCATORIAS_ = {
  especial: { hoja: 'Convocatoria Especial', claves: '_ClavesEspecial', propiedad: 'NOTAS_ESPECIAL_PUBLICAS' },
  parcial:  { hoja: 'Examen Parcial',        claves: '_ClavesParcial',  propiedad: 'NOTAS_PARCIAL_PUBLICAS' }
};

/** La entrada de CONVOCATORIAS_ que corresponde a p.conv, o null si no existe. */
function convocatoria_(conv) {
  var id = String(conv === undefined || conv === null || conv === '' ? 'especial' : conv);
  if (!Object.prototype.hasOwnProperty.call(CONVOCATORIAS_, id)) return null;
  var c = CONVOCATORIAS_[id];
  return { id: id, hoja: c.hoja, claves: c.claves, propiedad: c.propiedad };
}

function notasPublicas_(cv) {
  return propiedad_(cv.propiedad) === '1';
}

/** JSON con el examen al que responde, para que el cliente detecte un script que no lo conoce. */
function salidaConv_(cv, objeto) {
  objeto.conv = cv.id;
  return json(objeto);
}

function normalizarCabecera_(t) {
  return String(t == null ? '' : t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
}

/** Índice (base 0) de cada columna buscada por sus nombres posibles; -1 si falta. */
function columnasPorNombre_(cabeceras, buscadas) {
  var h = cabeceras.map(normalizarCabecera_);
  var out = {};
  Object.keys(buscadas).forEach(function (clave) {
    var idx = -1;
    for (var j = 0; j < h.length && idx === -1; j++) {
      if (buscadas[clave].indexOf(h[j]) !== -1) idx = j;
    }
    out[clave] = idx;
  });
  return out;
}

function numeroOCero_(v) {
  var n = Number(String(v).replace(',', '.'));
  return isNaN(n) ? 0 : n;
}

function evaluacionEspecial(p) {
  var s = verificarSesion_(p.sesion);
  if (!s) return sesionInvalida_();
  var cv = convocatoria_(p.conv);
  if (!cv) return json({ ok: false, error: 'Examen desconocido.' });
  var esProfesor = s.r === 'profesor';
  var publicadas = notasPublicas_(cv);

  // Sin publicar, el alumnado no recibe nada (ni su propia fila)
  if (!esProfesor && !publicadas) return salidaConv_(cv, { ok: true, publicadas: false, fila: null, detalle: [] });

  var ss = SpreadsheetApp.openById(propiedad_('EVALUACION_HOJA_ID') || EVALUACION_HOJA_ID);
  var hoja = ss.getSheetByName(cv.hoja);
  if (!hoja) return json({ ok: false, error: 'Falta la pestaña «' + cv.hoja + '» en la hoja de evaluación.' });

  var datos = hoja.getDataRange().getValues();
  if (datos.length < 2) return salidaConv_(cv, { ok: true, publicadas: publicadas, fila: null, detalle: [], total: 0, sinCorreo: 0, ambiguas: 0 });

  var c = columnasPorNombre_(datos[0], {
    correo: ['correo', 'email', 'correo electronico'],
    nombre: ['nombre', 'estudiante', 'alumno', 'apellidos y nombre'],
    modelo: ['modelo'],
    aciertos: ['aciertos'],
    errores: ['errores'],
    blancos: ['blancos', 'en blanco'],
    nota: ['nota', 'calificacion'],
    respuestas: ['respuestas'],
    codigo: ['codigo'],
    aviso: ['aviso']
  });
  if (c.correo === -1 || c.modelo === -1 || c.nota === -1 || c.respuestas === -1) {
    return json({ ok: false, error: 'La pestaña «' + cv.hoja + '» necesita las columnas correo, modelo, nota y respuestas.' });
  }

  var filas = datos.slice(1).filter(function (f) {
    return f.some(function (v) { return String(v).trim() !== ''; });
  });
  var cadena = function (v) { return v === undefined || v === null ? '' : String(v); };
  var tieneExamen = function (f) { return String(f[c.modelo]).trim() !== ''; };
  var correoDe = function (f) { return String(f[c.correo]).trim().toLowerCase(); };
  var nombreDe = function (f) { return c.nombre === -1 ? '' : cadena(f[c.nombre]).trim(); };

  // Control de ambigüedad: el mismo código en más de una fila con examen
  var porCodigo = {};
  if (c.codigo !== -1) {
    filas.filter(tieneExamen).forEach(function (f) {
      var k = cadena(f[c.codigo]).trim();
      if (k !== '') porCodigo[k] = (porCodigo[k] || 0) + 1;
    });
  }
  var esAmbigua = function (f) {
    if (!tieneExamen(f)) return false;
    if (c.aviso !== -1 && cadena(f[c.aviso]).trim() !== '') return true;
    if (c.codigo !== -1) {
      var k = cadena(f[c.codigo]).trim();
      if (k !== '' && porCodigo[k] > 1) return true;
    }
    return false;
  };

  var resumenDe = function (f) {
    return {
      modelo: String(f[c.modelo]).trim().toUpperCase(),
      aciertos: c.aciertos === -1 ? 0 : numeroOCero_(f[c.aciertos]),
      errores: c.errores === -1 ? 0 : numeroOCero_(f[c.errores]),
      blancos: c.blancos === -1 ? 0 : numeroOCero_(f[c.blancos]),
      nota: numeroOCero_(f[c.nota])
    };
  };
  var detalleDe = function (f) {
    return detalleEspecial_(ss, cv, String(f[c.modelo]).trim().toUpperCase(), String(f[c.respuestas]).replace(/\s+/g, ''));
  };

  if (esProfesor) {
    var conExamen = filas.filter(tieneExamen);
    var sinCorreo = conExamen.filter(function (f) { return correoDe(f).indexOf('@') === -1; }).length;
    var ambiguas = conExamen.filter(esAmbigua).length;
    var pedido = String(p.correo || '').trim().toLowerCase();
    if (pedido) {
      // Vista de un alumno concreto, tal como la vería con su cuenta
      var elegida = null;
      for (var k = 0; k < conExamen.length; k++) {
        if (correoDe(conExamen[k]) === pedido) { elegida = conExamen[k]; break; }
      }
      if (!elegida) return salidaConv_(cv, { ok: true, publicadas: publicadas, profesor: true, fila: null, detalle: [] });
      if (esAmbigua(elegida)) {
        return salidaConv_(cv, { ok: true, publicadas: publicadas, profesor: true, nombre: nombreDe(elegida), ambigua: true, fila: null, detalle: [] });
      }
      var dp = detalleDe(elegida);
      if (dp.error) return json({ ok: false, error: dp.error });
      return salidaConv_(cv, { ok: true, publicadas: publicadas, profesor: true, nombre: nombreDe(elegida), fila: resumenDe(elegida), detalle: dp.detalle });
    }
    var alumnos = filas.map(function (f) {
      var con = tieneExamen(f);
      var r = con ? resumenDe(f) : null;
      return {
        correo: correoDe(f),
        nombre: nombreDe(f),
        modelo: r ? r.modelo : '',
        aciertos: r ? r.aciertos : 0,
        errores: r ? r.errores : 0,
        blancos: r ? r.blancos : 0,
        nota: r ? r.nota : 0,
        conExamen: con,
        ambigua: esAmbigua(f)
      };
    });
    return salidaConv_(cv, { ok: true, publicadas: publicadas, profesor: true, fila: null, detalle: [], total: conExamen.length, sinExamen: filas.length - conExamen.length, sinCorreo: sinCorreo, ambiguas: ambiguas, alumnos: alumnos });
  }

  // Alumno: solo su fila, solo si tiene examen corregido y solo si no es ambigua
  var mia = null;
  for (var i = 0; i < filas.length; i++) {
    if (correoDe(filas[i]) === s.e && tieneExamen(filas[i])) { mia = filas[i]; break; }
  }
  if (!mia || esAmbigua(mia)) return salidaConv_(cv, { ok: true, publicadas: true, fila: null, detalle: [] });
  var dm = detalleDe(mia);
  if (dm.error) return json({ ok: false, error: dm.error });
  return salidaConv_(cv, { ok: true, publicadas: true, fila: resumenDe(mia), detalle: dm.detalle });
}

/** Claves y justificaciones del modelo indicado, con el estado de cada pregunta según las respuestas del alumno. */
function detalleEspecial_(ss, cv, modelo, respuestas) {
  var detalle = [];
  var hc = ss.getSheetByName(cv.claves);
  if (hc && hc.getLastRow() > 1) {
    var kd = hc.getDataRange().getValues();
    var k = columnasPorNombre_(kd[0], {
      modelo: ['modelo'],
      n: ['n', 'numero', 'pregunta'],
      clave: ['clave'],
      tema: ['tema'],
      enunciado: ['enunciado'],
      correcta: ['correcta', 'opcion correcta'],
      justificacion: ['justificacion'],
      aceptadas: ['aceptadas']
    });
    if (k.modelo === -1 || k.n === -1 || k.clave === -1) {
      return { error: 'La pestaña «' + cv.claves + '» necesita las columnas modelo, n y clave.', detalle: [] };
    }
    var cadena = function (v) { return v === undefined || v === null ? '' : String(v); };
    for (var r = 1; r < kd.length; r++) {
      if (String(kd[r][k.modelo]).trim().toUpperCase() !== modelo) continue;
      var n = Number(kd[r][k.n]);
      if (!(n >= 1)) continue;
      var marcada = (respuestas.charAt(n - 1) || '-').toUpperCase();
      var correcta = String(kd[r][k.clave]).trim().toUpperCase();
      // Respuestas dadas por buenas además de la clave (columna «aceptadas», p. ej. «AB»)
      var admitidas = k.aceptadas === -1 ? '' : cadena(kd[r][k.aceptadas]).trim().toUpperCase();
      var valida = marcada === correcta || (marcada !== '-' && marcada !== '*' && admitidas.indexOf(marcada) !== -1);
      var estado = valida ? 'acierto' : marcada === '-' ? 'blanco' : marcada === '*' ? 'doble' : 'error';
      detalle.push({
        n: n,
        marcada: marcada,
        clave: correcta,
        admitidas: admitidas,
        estado: estado,
        tema: k.tema === -1 ? '' : cadena(kd[r][k.tema]),
        enunciado: k.enunciado === -1 ? '' : cadena(kd[r][k.enunciado]),
        correcta: k.correcta === -1 ? '' : cadena(kd[r][k.correcta]),
        justificacion: k.justificacion === -1 ? '' : cadena(kd[r][k.justificacion])
      });
    }
    detalle.sort(function (a, b) { return a.n - b.n; });
  }
  return { error: '', detalle: detalle };
}

/** Publica u oculta las notas de un examen para el alumnado. Solo profesorado. */
function publicarNotasEspecial(p, e) {
  var s = verificarSesion_(p.sesion);
  if (!s) return sesionInvalida_();
  if (s.r !== 'profesor') return json({ ok: false, error: 'Sólo el profesorado puede publicar las notas.' });

  var d = cuerpoJson_(e);
  var cv = convocatoria_(d.conv !== undefined ? d.conv : p.conv);
  if (!cv) return json({ ok: false, error: 'Examen desconocido.' });
  // Acepta el booleano del JSON y también su forma en texto
  var publicar = (d.publicadas === true || d.publicadas === 'true') ? true : (d.publicadas === false || d.publicadas === 'false') ? false : null;
  if (publicar === null) return json({ ok: false, error: 'Falta indicar si se publican o se ocultan.' });
  PropertiesService.getScriptProperties().setProperty(cv.propiedad, publicar ? '1' : '0');
  return salidaConv_(cv, { ok: true, notasPublicadas: publicar });
}

/* ------------------------------------------------------------------ */
/* 5. Buzón de dudas                                                   */
/* ------------------------------------------------------------------ */

/**
 * Antes la duda se guardaba sólo en el navegador del alumno y el profesor
 * nunca la veía. Ahora vive en la pestaña oculta `_Dudas` de la hoja de
 * entregas (fuera de la lista blanca de anotarFila y del barrido de
 * misEntregas, que ignora las pestañas que empiezan por `_`):
 *   · enviarDuda    — cualquier sesión; el correo sale de la sesión
 *   · misDudas      — estudiante: las suyas; profesor: todas
 *   · responderDuda — sólo profesor
 *   · borrarDuda    — sólo profesor
 */
var HOJA_DUDAS = '_Dudas';
var CABECERAS_DUDAS = ['id', 'recibidaEn', 'correo', 'nombre', 'temaId', 'temaTitulo', 'pregunta', 'estado', 'respuesta', 'respondidaEn'];
var MAX_PREGUNTA = 4000;
var MAX_PENDIENTES_POR_ALUMNO = 20;

function hojaDudas_() {
  var libro = SpreadsheetApp.openById(HOJA_ID);
  var hoja = libro.getSheetByName(HOJA_DUDAS);
  if (!hoja) {
    hoja = libro.insertSheet(HOJA_DUDAS);
    hoja.getRange(1, 1, 1, CABECERAS_DUDAS.length).setValues([CABECERAS_DUDAS]).setFontWeight('bold');
    hoja.setFrozenRows(1);
    hoja.hideSheet();
  }
  return hoja;
}

function filasDudas_(hoja) {
  if (hoja.getLastRow() < 2) return [];
  return hoja.getRange(2, 1, hoja.getLastRow() - 1, CABECERAS_DUDAS.length).getValues();
}

function dudaAObjeto_(f) {
  var fecha = function (v) { return (v instanceof Date) ? v.toISOString() : String(v || ''); };
  return {
    id: String(f[0]),
    recibidaEn: fecha(f[1]),
    correo: String(f[2]),
    nombre: String(f[3]),
    temaId: String(f[4]),
    temaTitulo: String(f[5]),
    pregunta: String(f[6]),
    estado: String(f[7]) === 'respondida' ? 'respondida' : 'pendiente',
    respuesta: String(f[8] || ''),
    respondidaEn: fecha(f[9])
  };
}

function cuerpoJson_(e) {
  try { return JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (err) { return {}; }
}

function enviarDuda(p, e) {
  var s = verificarSesion_(p.sesion);
  if (!s) return sesionInvalida_();

  var d = cuerpoJson_(e);
  var pregunta = String(d.pregunta || '').trim();
  if (!pregunta) return json({ ok: false, error: 'La duda está vacía.' });
  if (pregunta.length > MAX_PREGUNTA) return json({ ok: false, error: 'La duda es demasiado larga (máximo ' + MAX_PREGUNTA + ' caracteres).' });

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var hoja = hojaDudas_();
    var pendientes = filasDudas_(hoja).filter(function (f) {
      return String(f[2]) === s.e && String(f[7]) !== 'respondida';
    }).length;
    if (pendientes >= MAX_PENDIENTES_POR_ALUMNO) {
      return json({ ok: false, error: 'Tienes ' + pendientes + ' dudas sin responder. Espera a que se respondan antes de enviar más.' });
    }

    var id = 'd_' + Date.now() + '_' + Math.floor(Math.random() * 1e6);
    var ahora = new Date();
    hoja.appendRow([
      id, ahora, s.e,
      textoSeguro_(String(d.nombre || '').slice(0, 120)),
      textoSeguro_(String(d.temaId || '').slice(0, 60)),
      textoSeguro_(String(d.temaTitulo || '').slice(0, 200)),
      textoSeguro_(pregunta),
      'pendiente', '', ''
    ]);
    return json({ ok: true, duda: dudaAObjeto_([id, ahora, s.e, d.nombre || '', d.temaId || '', d.temaTitulo || '', pregunta, 'pendiente', '', '']) });
  } finally {
    lock.releaseLock();
  }
}

function misDudas(p) {
  var s = verificarSesion_(p.sesion);
  if (!s) return sesionInvalida_();

  var dudas = filasDudas_(hojaDudas_())
    .filter(function (f) { return f[0] !== '' && (s.r === 'profesor' || String(f[2]) === s.e); })
    .map(dudaAObjeto_);
  dudas.reverse(); // la más reciente primero
  return json({ ok: true, dudas: dudas });
}

/** Localiza la fila (base 1) de una duda por su id, o -1. */
function filaDeDuda_(hoja, id) {
  var ids = hoja.getLastRow() < 2 ? [] : hoja.getRange(2, 1, hoja.getLastRow() - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) if (String(ids[i][0]) === id) return i + 2;
  return -1;
}

function responderDuda(p, e) {
  var s = verificarSesion_(p.sesion);
  if (!s) return sesionInvalida_();
  if (s.r !== 'profesor') return json({ ok: false, error: 'Sólo el profesorado puede responder dudas.' });

  var d = cuerpoJson_(e);
  var respuesta = String(d.respuesta || '').trim();
  if (!respuesta) return json({ ok: false, error: 'La respuesta está vacía.' });

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var hoja = hojaDudas_();
    var fila = filaDeDuda_(hoja, String(d.id || ''));
    if (fila === -1) return json({ ok: false, error: 'Esa duda ya no existe.' });
    // Columnas 8–10: estado, respuesta, respondidaEn
    hoja.getRange(fila, 8, 1, 3).setValues([['respondida', textoSeguro_(respuesta.slice(0, MAX_LONGITUD)), new Date()]]);
    var duda = dudaAObjeto_(hoja.getRange(fila, 1, 1, CABECERAS_DUDAS.length).getValues()[0]);
    // El aviso por correo es opcional y nunca impide guardar la respuesta
    var avisado = false;
    var errorAviso = '';
    if (d.avisar === true) {
      try {
        avisarRespuestaDuda_(duda, respuesta, s.e);
        avisado = true;
      } catch (err) {
        errorAviso = String(err && err.message ? err.message : err);
      }
    }
    return json({ ok: true, duda: duda, avisado: avisado, errorAviso: errorAviso });
  } finally {
    lock.releaseLock();
  }
}

function borrarDuda(p, e) {
  var s = verificarSesion_(p.sesion);
  if (!s) return sesionInvalida_();
  if (s.r !== 'profesor') return json({ ok: false, error: 'Sólo el profesorado puede borrar dudas.' });

  var d = cuerpoJson_(e);
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var hoja = hojaDudas_();
    var fila = filaDeDuda_(hoja, String(d.id || ''));
    if (fila !== -1) hoja.deleteRow(fila);
    return json({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

/* ------------------------------------------------------------------ */
/* 6. Cuaderno de parejas: lectura y calificación (profesorado)        */
/* ------------------------------------------------------------------ */

var HOJA_CUADERNO = 'Cuaderno de parejas';

/**
 * Todas las entregas del cuaderno, con el número de fila de la hoja. Sólo
 * profesorado. Antes el panel del profesor leía el localStorage de su
 * navegador y no veía lo que enviaba el alumnado.
 */
function cuaderno(p) {
  var s = verificarSesion_(p.sesion);
  if (!s) return sesionInvalida_();
  if (s.r !== 'profesor') return json({ ok: false, error: 'Sólo el profesorado puede ver el cuaderno de todas las parejas.' });

  var hoja = SpreadsheetApp.openById(HOJA_ID).getSheetByName(HOJA_CUADERNO);
  if (!hoja || hoja.getLastRow() < 2) return json({ ok: true, filas: [], notasPublicadas: notasCuadernoPublicadas_() });

  var datos = hoja.getDataRange().getValues();
  var cabeceras = datos[0].map(String);
  var filas = [];
  for (var f = 1; f < datos.length; f++) {
    var obj = { _fila: f + 1 };
    for (var c = 0; c < cabeceras.length; c++) {
      if (cabeceras[c] === '') continue;
      var v = datos[f][c];
      obj[cabeceras[c]] = (v instanceof Date) ? v.toISOString() : String(v);
    }
    filas.push(obj);
  }
  return json({ ok: true, filas: filas, notasPublicadas: notasCuadernoPublicadas_() });
}

/**
 * Las notas del cuaderno no se enseñan al alumnado hasta que el profesor las
 * publica. El interruptor vive en la propiedad NOTAS_CUADERNO_PUBLICAS ('1').
 * Al publicar, cada pareja ve su nota y su comentario en «Mis entregas»; las
 * filas sin calificar siguen sin nada que mostrar.
 */
function notasCuadernoPublicadas_() {
  return propiedad_('NOTAS_CUADERNO_PUBLICAS') === '1';
}

function publicarNotasCuaderno(p, e) {
  var s = verificarSesion_(p.sesion);
  if (!s) return sesionInvalida_();
  if (s.r !== 'profesor') return json({ ok: false, error: 'Sólo el profesorado puede publicar las notas.' });

  var d = cuerpoJson_(e);
  if (typeof d.publicadas !== 'boolean') return json({ ok: false, error: 'Falta indicar si se publican o se ocultan.' });
  PropertiesService.getScriptProperties().setProperty('NOTAS_CUADERNO_PUBLICAS', d.publicadas ? '1' : '0');
  return json({ ok: true, notasPublicadas: d.publicadas });
}


/* ------------------------------------------------------------------ */
/* Correo: recordatorios y aviso de respuesta a una duda               */
/* ------------------------------------------------------------------ */

/**
 * Envía correos desde la cuenta del profesor (MailApp, permiso
 * script.send_mail). Solo profesorado. Cada persona recibe su propio mensaje
 * (no hay copia oculta con la lista de la clase) y las respuestas van al
 * correo del profesor que lo envió.
 *
 * Límites: destinatarios con correo válido de la UGR o personal, sin
 * repetidos, máximo 300 por envío y sin superar la cuota diaria de la cuenta
 * (unos 100 en cuentas personales, 1500 en Workspace). Cada envío queda
 * anotado en la pestaña oculta `_Correos`.
 */
var HOJA_CORREOS = '_Correos';
var MAX_DESTINATARIOS = 300;
var MAX_CUERPO_CORREO = 3000;
var NOMBRE_REMITENTE = 'QFDOS · Química Farmacéutica II';
var URL_PLATAFORMA = 'https://jjdmochon.github.io/qfdos-web-v3/';

/** Ejecutar UNA vez desde el editor (Ejecutar → autorizarCorreo) para conceder el permiso de correo. */
function autorizarCorreo() {
  Logger.log('Correo listo. Cuota diaria restante: ' + MailApp.getRemainingDailyQuota());
}

function destinatarioValido_(c) {
  return /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(c) &&
    (terminaEn_(c, DOMINIOS_UGR) || terminaEn_(c, DOMINIOS_PERSONALES));
}

function anotarCorreo_(quien, asunto, tipo, enviados, fallidos) {
  var libro = SpreadsheetApp.openById(HOJA_ID);
  var hoja = libro.getSheetByName(HOJA_CORREOS);
  if (!hoja) {
    hoja = libro.insertSheet(HOJA_CORREOS);
    hoja.getRange(1, 1, 1, 6).setValues([['fecha', 'profesor', 'tipo', 'asunto', 'enviados', 'fallidos']]).setFontWeight('bold');
    hoja.setFrozenRows(1);
    hoja.hideSheet();
  }
  hoja.appendRow([new Date(), quien, tipo, textoSeguro_(asunto), enviados, fallidos]);
}

function enviarRecordatorio(p, e) {
  var s = verificarSesion_(p.sesion);
  if (!s) return sesionInvalida_();
  if (s.r !== 'profesor') return json({ ok: false, error: 'Sólo el profesorado puede enviar recordatorios.' });

  var d = cuerpoJson_(e);
  var asunto = String(d.asunto || '').replace(/[\r\n]+/g, ' ').trim().slice(0, 150);
  var cuerpo = String(d.cuerpo || '').trim().slice(0, MAX_CUERPO_CORREO);
  if (!asunto || !cuerpo) return json({ ok: false, error: 'Faltan el asunto o el mensaje.' });
  if (!Array.isArray(d.destinatarios) || !d.destinatarios.length) return json({ ok: false, error: 'No hay destinatarios.' });

  var vistos = {};
  var destinatarios = [];
  var descartados = [];
  d.destinatarios.forEach(function (c) {
    var correo = String(c || '').trim().toLowerCase();
    if (vistos.hasOwnProperty(correo)) return;
    vistos[correo] = true;
    if (destinatarioValido_(correo)) destinatarios.push(correo);
    else descartados.push(correo.slice(0, 60));
  });
  if (!destinatarios.length) return json({ ok: false, error: 'Ningún destinatario tiene un correo válido.' });
  if (destinatarios.length > MAX_DESTINATARIOS) {
    return json({ ok: false, error: 'Demasiados destinatarios (máximo ' + MAX_DESTINATARIOS + ' por envío).' });
  }

  var cuota = MailApp.getRemainingDailyQuota();
  if (cuota < destinatarios.length) {
    return json({ ok: false, codigo: 'cuota_correo', error: 'Hoy solo quedan ' + cuota + ' correos por enviar en esta cuenta y vas a enviar ' + destinatarios.length + '.' });
  }

  var pie = '\n\n—\nMensaje enviado desde la plataforma QFDOS (' + URL_PLATAFORMA + '). Puedes responder a este correo.';
  var enviados = 0;
  var fallidos = [];
  destinatarios.forEach(function (correo) {
    try {
      MailApp.sendEmail({
        to: correo,
        subject: '[QFDOS] ' + asunto.replace(/^\[QFDOS\]\s*/i, ''),
        body: cuerpo + pie,
        replyTo: s.e,
        name: NOMBRE_REMITENTE
      });
      enviados++;
    } catch (err) {
      fallidos.push(correo);
    }
  });
  anotarCorreo_(s.e, asunto, String(d.tipo || 'recordatorio').slice(0, 30), enviados, fallidos.length);
  return json({
    ok: true, enviados: enviados, fallidos: fallidos, descartados: descartados,
    cuotaRestante: MailApp.getRemainingDailyQuota()
  });
}

/** Correo al alumno cuando el profesor responde su duda. Lanza si falla. */
function avisarRespuestaDuda_(duda, respuesta, profesor) {
  if (!destinatarioValido_(String(duda.correo || '').toLowerCase())) throw new Error('El correo de la duda no es válido.');
  var cuerpo =
    'Hola' + (duda.nombre ? ' ' + duda.nombre : '') + ',\n\n' +
    'Han respondido tu duda' + (duda.temaTitulo ? ' sobre «' + duda.temaTitulo + '»' : '') + ':\n\n' +
    'Tu pregunta:\n' + duda.pregunta.slice(0, 1500) + '\n\n' +
    'Respuesta:\n' + respuesta.slice(0, 2500) + '\n\n' +
    'También la tienes en la plataforma, en el buzón de dudas: ' + URL_PLATAFORMA +
    '\n\n—\nMensaje enviado desde la plataforma QFDOS. Puedes responder a este correo.';
  MailApp.sendEmail({
    to: duda.correo,
    subject: '[QFDOS] Respuesta a tu duda',
    body: cuerpo,
    replyTo: profesor,
    name: NOMBRE_REMITENTE
  });
}

/** Devuelve el índice (base 1) de una columna, creándola al final si no existe. */
function columnaOCrear_(hoja, nombre) {
  var ancho = hoja.getLastColumn();
  var cab = ancho > 0 ? hoja.getRange(1, 1, 1, ancho).getValues()[0].map(String) : [];
  var i = cab.indexOf(nombre);
  if (i !== -1) return i + 1;
  hoja.getRange(1, ancho + 1, 1, 1).setValues([[nombre]]).setFontWeight('bold');
  return ancho + 1;
}

/**
 * Guarda la nota y el comentario del profesor en la fila de esa entrega.
 * Recibe por POST { fila, recibidoEn, nota, comentario }. `recibidoEn` sirve
 * de guarda: si alguien ha borrado o insertado filas y ya no coincide, se
 * rechaza en vez de calificar a otra pareja.
 */
function calificarCuaderno(p, e) {
  var s = verificarSesion_(p.sesion);
  if (!s) return sesionInvalida_();
  if (s.r !== 'profesor') return json({ ok: false, error: 'Sólo el profesorado puede calificar.' });

  var d = cuerpoJson_(e);
  var fila = Number(d.fila);
  var nota = Number(d.nota);
  var comentario = String(d.comentario || '').slice(0, 4000);
  if (!(fila >= 2) || fila !== Math.floor(fila)) return json({ ok: false, error: 'Fila no válida.' });
  if (d.nota === '' || d.nota === null || d.nota === undefined || isNaN(nota) || nota < 0 || nota > 10) {
    return json({ ok: false, error: 'La nota tiene que estar entre 0 y 10.' });
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var hoja = SpreadsheetApp.openById(HOJA_ID).getSheetByName(HOJA_CUADERNO);
    if (!hoja || fila > hoja.getLastRow()) return json({ ok: false, codigo: 'fila_cambiada', error: 'Esa entrega ya no existe. Recarga el panel.' });

    var colRecibido = columnaOCrear_(hoja, 'recibidoEn');
    var actual = hoja.getRange(fila, colRecibido, 1, 1).getValues()[0][0];
    var actualIso = (actual instanceof Date) ? actual.toISOString() : String(actual);
    if (String(d.recibidoEn || '') !== actualIso) {
      return json({ ok: false, codigo: 'fila_cambiada', error: 'La hoja ha cambiado desde que cargaste el panel. Recárgalo y vuelve a calificar.' });
    }

    var ahora = new Date();
    hoja.getRange(fila, columnaOCrear_(hoja, 'notaProfesor'), 1, 1).setValues([[Math.round(nota * 100) / 100]]);
    hoja.getRange(fila, columnaOCrear_(hoja, 'comentarioProfesor'), 1, 1).setValues([[textoSeguro_(comentario)]]);
    hoja.getRange(fila, columnaOCrear_(hoja, 'calificadoEn'), 1, 1).setValues([[ahora]]);
    return json({ ok: true, fila: fila, calificadoEn: ahora.toISOString() });
  } finally {
    lock.releaseLock();
  }
}

/* ------------------------------------------------------------------ */
/* 7. Seguimiento del alumnado (profesorado)                           */
/* ------------------------------------------------------------------ */

/**
 * Hoja de calificaciones de los tests (la escribe Calificaciones.gs). Se abre
 * por id porque es otro libro; este script corre con la cuenta del profesor,
 * que es la propietaria de los dos. Se puede cambiar con la propiedad
 * CALIFICACIONES_HOJA_ID.
 */
var CALIFICACIONES_HOJA_ID = '1ha8QIAHQqK7PFm0wQJfeSsG3Y24_vovAlphvVfR7gME';
var HOJA_TESTS = 'Respuestas_QFDOS';

function iso_(v) {
  return (v instanceof Date) ? v.toISOString() : String(v === undefined || v === null ? '' : v);
}

/**
 * «Marca Temporal» de la hoja de tests: la escribe el navegador como texto
 * («29/09/2026 11:38») y Sheets puede dejarla como texto o convertirla en
 * fecha. Se pasa a ISO para poder comparar; vacío si no se entiende.
 */
function marcaAIso_(v) {
  if (v instanceof Date) return v.toISOString();
  var m = String(v || '').match(/^\s*(\d{1,2})\/(\d{1,2})\/(\d{4})[\s,]*(?:(\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
  if (!m) return '';
  var d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]), Number(m[4] || 0), Number(m[5] || 0), Number(m[6] || 0));
  return isNaN(d.getTime()) ? '' : d.toISOString();
}

function correoValido_(v) {
  var c = String(v || '').trim().toLowerCase();
  return c.indexOf('@') > 0 ? c : '';
}

/** Filas de una pestaña como objetos {cabecera: valor}; [] si no existe. */
function filasComoObjetos_(libro, nombre) {
  var hoja = libro.getSheetByName(nombre);
  if (!hoja || hoja.getLastRow() < 2) return [];
  var datos = hoja.getDataRange().getValues();
  var cab = datos[0].map(String);
  var filas = [];
  for (var f = 1; f < datos.length; f++) {
    var o = {};
    for (var c = 0; c < cab.length; c++) if (cab[c] !== '') o[cab[c]] = datos[f][c];
    filas.push(o);
  }
  return filas;
}

/**
 * Una fila por estudiante con lo que ha hecho: normas firmadas, cuaderno,
 * tests por tema y flashcards. La lista de matriculados es la hoja de
 * evaluación (correo, nombre y, si existe, una columna «Grupo»); quien aparece
 * en otras hojas y no está en ella se marca `enLista: false`. Sin esa lista no
 * se puede saber quién NO ha entregado nada.
 */
function seguimiento(p) {
  var s = verificarSesion_(p.sesion);
  if (!s) return sesionInvalida_();
  if (s.r !== 'profesor') return json({ ok: false, error: 'Sólo el profesorado puede ver el seguimiento.' });

  var alumnos = {};
  var alumno_ = function (correo, nombre) {
    var a = alumnos[correo];
    if (!a) {
      a = alumnos[correo] = {
        email: correo, nombre: '', grupo: '', enLista: false,
        normas: null, cuaderno: null, tests: {}, flashcards: 0, ultima: ''
      };
    }
    if (!a.nombre && nombre) a.nombre = String(nombre).trim();
    return a;
  };
  var actividad_ = function (a, cuando) {
    if (cuando && cuando > a.ultima) a.ultima = cuando;
  };

  var libro = SpreadsheetApp.openById(HOJA_ID);

  // 1. Lista de matriculados (hoja de evaluación)
  var hayLista = false;
  var libroEval = SpreadsheetApp.openById(propiedad_('EVALUACION_HOJA_ID') || EVALUACION_HOJA_ID);
  var hojaEval = libroEval.getSheets()[0];
  if (hojaEval && hojaEval.getLastRow() >= 2) {
    var de = hojaEval.getDataRange().getValues();
    var col = columnasEvaluacion_(de[0]);
    var colGrupo = -1;
    for (var g = 0; g < de[0].length; g++) if (/grupo/i.test(String(de[0][g]))) { colGrupo = g; break; }
    if (col.correo !== -1) {
      for (var i = 1; i < de.length; i++) {
        var ce = correoValido_(de[i][col.correo]);
        if (!ce) continue;
        var ae = alumno_(ce, col.nombre !== -1 ? de[i][col.nombre] : '');
        ae.enLista = true;
        if (colGrupo !== -1) ae.grupo = String(de[i][colGrupo] || '').trim();
        hayLista = true;
      }
    }
  }

  // 2. Normas de seguridad firmadas
  filasComoObjetos_(libro, 'normas de seguridad').forEach(function (r) {
    var c = correoValido_(r.cuentaVerificada || r.email);
    if (!c) return;
    var a = alumno_(c, r.nombre);
    var cuando = iso_(r.recibidoEn);
    if (!a.normas || cuando > a.normas) a.normas = cuando || 'firmada';
    actividad_(a, cuando);
  });

  // 3. Cuaderno de parejas: la entrega cuenta para los dos miembros y para quien la envió
  var porCuaderno = {};
  filasComoObjetos_(libro, HOJA_CUADERNO).forEach(function (r) {
    var cuando = iso_(r.recibidoEn);
    var miembros = {};
    [[r.email1, r.alumno1], [r.email2, r.alumno2], [r.cuentaVerificada, '']].forEach(function (par) {
      var c = correoValido_(par[0]);
      if (c) miembros[c] = par[1];
    });
    Object.keys(miembros).forEach(function (c) {
      var a = alumno_(c, miembros[c]);
      var previo = a.cuaderno;
      var nota = (r.notaProfesor === '' || r.notaProfesor === undefined) ? null : Number(r.notaProfesor);
      a.cuaderno = {
        entregas: (previo ? previo.entregas : 0) + 1,
        ultima: previo && previo.ultima > cuando ? previo.ultima : cuando,
        // La nota es la de la entrega más reciente
        nota: (previo && previo.ultima > cuando) ? previo.nota : (isNaN(nota) ? null : nota)
      };
      actividad_(a, cuando);
    });
  });

  // 4. Tests y flashcards (otro libro)
  var hayTests = true;
  try {
    var libroTests = SpreadsheetApp.openById(propiedad_('CALIFICACIONES_HOJA_ID') || CALIFICACIONES_HOJA_ID);
    filasComoObjetos_(libroTests, HOJA_TESTS).forEach(function (r) {
      var c = correoValido_(r['Correo UGR']);
      if (!c) return;
      var a = alumno_(c, r['Apellidos y Nombre']);
      var cuando = marcaAIso_(r['Marca Temporal']);
      var modo = String(r['Modo Evaluación'] || '');
      actividad_(a, cuando);
      if (modo === 'flashcards_autoevaluacion') { a.flashcards++; return; }
      var tema = String(r['Tema'] || '');
      if (!tema) return;
      var t = a.tests[tema] || (a.tests[tema] = { intentos: 0, mejor: null, ultima: '' });
      var nota = Number(r['Nota Final (/10)']);
      t.intentos++;
      if (!isNaN(nota) && (t.mejor === null || nota > t.mejor)) t.mejor = nota;
      if (cuando > t.ultima) t.ultima = cuando;
    });
  } catch (err) {
    hayTests = false;  // sin acceso a la hoja de tests: se sigue con el resto
  }

  var lista = Object.keys(alumnos).map(function (c) { return alumnos[c]; });
  lista.sort(function (x, y) {
    return (x.nombre || x.email).toLowerCase().localeCompare((y.nombre || y.email).toLowerCase());
  });
  return json({ ok: true, generado: new Date().toISOString(), hayLista: hayLista, hayTests: hayTests, alumnos: lista });
}

/* ------------------------------------------------------------------ */
/* 8. Materiales en Drive (profesorado)                                */
/* ------------------------------------------------------------------ */

/**
 * Antes los ficheros que subía el profesor se quedaban en el IndexedDB de su
 * navegador y había que subirlos otra vez a Drive y pegar el enlace. Ahora el
 * fichero va directamente a una carpeta de Drive y se devuelve el enlace.
 *
 * Cómo se sube: el navegador manda el fichero en fragmentos de 3 MiB
 * (`subirFragmento`) y este script los reenvía a una sesión de subida
 * reanudable de la API de Drive (`iniciarSubida`), de modo que nunca se carga
 * el fichero entero en memoria. Solo se necesita el permiso `drive.file`: el
 * script solo puede tocar los ficheros y la carpeta que ha creado él mismo, no
 * el resto del Drive.
 *
 * Requiere, en appsscript.json, el permiso `drive.file` y el servicio
 * avanzado de Drive (ver google-apps-script/appsscript.json), y haber
 * ejecutado una vez `autorizarDrive` desde el editor.
 */
var CARPETA_MATERIALES = 'QFDOS · Materiales del curso';
var FRAGMENTO_BYTES = 3 * 1024 * 1024;        // múltiplo de 256 KiB, como exige Drive
var MAX_SUBIDA_BYTES = 50 * 1024 * 1024;
var EXTENSIONES_PERMITIDAS = ['pdf', 'ppt', 'pptx', 'doc', 'docx', 'xls', 'xlsx', 'csv', 'txt', 'png', 'jpg', 'jpeg', 'webp', 'svg', 'zip', 'mp3', 'm4a', 'wav'];
var DRIVE_API = 'https://www.googleapis.com/drive/v3';
var DRIVE_SUBIDA = 'https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&supportsAllDrives=true';

function cabeceraDrive_(extra) {
  var h = { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() };
  if (extra) Object.keys(extra).forEach(function (k) { h[k] = extra[k]; });
  return h;
}

/** Devuelve una cabecera de respuesta sin importar las mayúsculas. */
function cabeceraRespuesta_(resp, nombre) {
  var todas = resp.getAllHeaders ? resp.getAllHeaders() : resp.getHeaders();
  var buscada = nombre.toLowerCase();
  var claves = Object.keys(todas || {});
  for (var i = 0; i < claves.length; i++) if (claves[i].toLowerCase() === buscada) return String(todas[claves[i]]);
  return '';
}

function jsonDrive_(resp) {
  try { return JSON.parse(resp.getContentText()); } catch (err) { return {}; }
}

/** Mensaje legible de un error de la API de Drive. */
function errorDrive_(resp, contexto) {
  var cuerpo = jsonDrive_(resp);
  var msg = (cuerpo.error && (cuerpo.error.message || cuerpo.error)) || resp.getContentText().slice(0, 200);
  return contexto + ' (Drive ' + resp.getResponseCode() + '): ' + msg;
}

/** Carpeta donde caen los materiales; se crea la primera vez y se recuerda su id. */
function carpetaMateriales_() {
  var id = propiedad_('MATERIALES_CARPETA_ID');
  if (id) {
    var r = UrlFetchApp.fetch(DRIVE_API + '/files/' + id + '?fields=id,trashed&supportsAllDrives=true', {
      headers: cabeceraDrive_(), muteHttpExceptions: true
    });
    if (r.getResponseCode() === 200 && !jsonDrive_(r).trashed) return id;
  }
  var c = UrlFetchApp.fetch(DRIVE_API + '/files?fields=id&supportsAllDrives=true', {
    method: 'post',
    headers: cabeceraDrive_(),
    contentType: 'application/json; charset=UTF-8',
    payload: JSON.stringify({ name: CARPETA_MATERIALES, mimeType: 'application/vnd.google-apps.folder' }),
    muteHttpExceptions: true
  });
  if (c.getResponseCode() !== 200) throw new Error(errorDrive_(c, 'No se pudo crear la carpeta de materiales'));
  var nuevo = jsonDrive_(c).id;
  PropertiesService.getScriptProperties().setProperty('MATERIALES_CARPETA_ID', nuevo);
  return nuevo;
}

function extension_(nombre) {
  var m = String(nombre || '').toLowerCase().match(/\.([a-z0-9]{1,5})$/);
  return m ? m[1] : '';
}

function enlaceArchivo_(id) {
  return 'https://drive.google.com/file/d/' + id + '/view';
}

/**
 * Ejecutar UNA vez desde el editor (Ejecutar → autorizarDrive): pide el
 * permiso de Drive y comprueba que todo está bien creando la carpeta de
 * materiales. El resultado sale en el Registro de ejecución.
 */
function autorizarDrive() {
  var id = carpetaMateriales_();
  Logger.log('Drive listo. Carpeta de materiales: https://drive.google.com/drive/folders/' + id);
}

/**
 * Empieza una subida. Recibe por POST { nombre, mime, tamano } y devuelve el
 * id de subida y el tamaño de fragmento que debe usar el navegador.
 */
function iniciarSubida(p, e) {
  var s = verificarSesion_(p.sesion);
  if (!s) return sesionInvalida_();
  if (s.r !== 'profesor') return json({ ok: false, error: 'Sólo el profesorado puede subir materiales.' });

  var d = cuerpoJson_(e);
  var nombre = String(d.nombre || '').replace(/[\\/\r\n]+/g, ' ').trim().slice(0, 180);
  var tamano = Number(d.tamano);
  if (!nombre) return json({ ok: false, error: 'Falta el nombre del fichero.' });
  if (EXTENSIONES_PERMITIDAS.indexOf(extension_(nombre)) === -1) {
    return json({ ok: false, error: 'Tipo de fichero no admitido (.' + extension_(nombre) + '). Admitidos: ' + EXTENSIONES_PERMITIDAS.join(', ') + '.' });
  }
  if (!(tamano > 0) || tamano !== Math.floor(tamano)) return json({ ok: false, error: 'Tamaño no válido.' });
  if (tamano > MAX_SUBIDA_BYTES) return json({ ok: false, error: 'El fichero pesa ' + Math.round(tamano / 1048576) + ' MB; el máximo es ' + Math.round(MAX_SUBIDA_BYTES / 1048576) + ' MB.' });
  var mime = String(d.mime || 'application/octet-stream').slice(0, 120);

  var carpeta = carpetaMateriales_();
  var resp = UrlFetchApp.fetch(DRIVE_SUBIDA, {
    method: 'post',
    headers: cabeceraDrive_({ 'X-Upload-Content-Type': mime, 'X-Upload-Content-Length': String(tamano) }),
    contentType: 'application/json; charset=UTF-8',
    payload: JSON.stringify({ name: nombre, parents: [carpeta] }),
    muteHttpExceptions: true
  });
  if (resp.getResponseCode() !== 200) return json({ ok: false, error: errorDrive_(resp, 'Drive no ha aceptado la subida') });
  var sesionSubida = cabeceraRespuesta_(resp, 'Location');
  if (!sesionSubida) return json({ ok: false, error: 'Drive no ha devuelto la sesión de subida.' });

  var id = 'sub_' + Date.now() + '_' + Math.floor(Math.random() * 1e6);
  CacheService.getScriptCache().put(id, JSON.stringify({
    url: sesionSubida, tamano: tamano, mime: mime, nombre: nombre, offset: 0, dueno: s.e
  }), 21600);
  return json({ ok: true, subida: id, fragmento: FRAGMENTO_BYTES });
}

/**
 * Recibe un fragmento (base64 en el cuerpo) de una subida empezada. `inicio`
 * es el byte en el que empieza y tiene que coincidir con lo ya recibido: si no
 * coincide se devuelve el punto real para que el navegador retome desde ahí.
 * Con el último fragmento, Drive devuelve el fichero y se comparte con enlace.
 */
function subirFragmento(p, e) {
  var s = verificarSesion_(p.sesion);
  if (!s) return sesionInvalida_();
  if (s.r !== 'profesor') return json({ ok: false, error: 'Sólo el profesorado puede subir materiales.' });

  var cache = CacheService.getScriptCache();
  var estado = null;
  try { estado = JSON.parse(cache.get(String(p.subida || '')) || 'null'); } catch (err) { estado = null; }
  if (!estado || estado.dueno !== s.e) return json({ ok: false, codigo: 'subida_desconocida', error: 'La subida ha caducado. Empieza de nuevo.' });

  var inicio = Number(p.inicio);
  if (inicio !== estado.offset) return json({ ok: false, codigo: 'fuera_de_orden', offset: estado.offset, error: 'Fragmento fuera de orden.' });

  var bytes;
  try { bytes = Utilities.base64Decode(String((e && e.postData && e.postData.contents) || '')); } catch (err) { bytes = []; }
  if (!bytes.length) return json({ ok: false, error: 'Fragmento vacío.' });

  var fin = inicio + bytes.length - 1;
  var ultimo = fin + 1 === estado.tamano;
  if (fin + 1 > estado.tamano) return json({ ok: false, error: 'El fragmento se sale del tamaño anunciado.' });
  // Drive exige múltiplos de 256 KiB salvo en el último
  if (!ultimo && bytes.length % 262144 !== 0) return json({ ok: false, error: 'Tamaño de fragmento no válido.' });

  var resp = UrlFetchApp.fetch(estado.url, {
    method: 'put',
    headers: { 'Content-Range': 'bytes ' + inicio + '-' + fin + '/' + estado.tamano },
    contentType: 'application/octet-stream',
    payload: bytes,
    followRedirects: false,
    muteHttpExceptions: true
  });
  var codigo = resp.getResponseCode();

  if (codigo === 308) {
    // Drive indica hasta dónde ha recibido en la cabecera Range: bytes=0-N
    var rango = cabeceraRespuesta_(resp, 'Range').match(/-(\d+)$/);
    estado.offset = rango ? Number(rango[1]) + 1 : fin + 1;
    cache.put(String(p.subida), JSON.stringify(estado), 21600);
    return json({ ok: true, completo: false, offset: estado.offset });
  }
  if (codigo === 200 || codigo === 201) {
    cache.remove(String(p.subida));
    var f = jsonDrive_(resp);
    if (!f.id) return json({ ok: false, error: 'Drive no ha devuelto el fichero subido.' });

    var compartido = true;
    var perm = UrlFetchApp.fetch(DRIVE_API + '/files/' + f.id + '/permissions?supportsAllDrives=true', {
      method: 'post',
      headers: cabeceraDrive_(),
      contentType: 'application/json; charset=UTF-8',
      payload: JSON.stringify({ type: 'anyone', role: 'reader' }),
      muteHttpExceptions: true
    });
    if (perm.getResponseCode() !== 200) compartido = false;

    return json({
      ok: true, completo: true,
      archivo: { id: f.id, nombre: f.name || estado.nombre, mime: f.mimeType || estado.mime, tamano: estado.tamano, url: enlaceArchivo_(f.id), compartido: compartido }
    });
  }
  return json({ ok: false, error: errorDrive_(resp, 'Drive ha rechazado el fragmento') });
}

/** Ficheros de la carpeta de materiales, los más recientes primero. */
function materiales(p) {
  var s = verificarSesion_(p.sesion);
  if (!s) return sesionInvalida_();
  if (s.r !== 'profesor') return json({ ok: false, error: 'Sólo el profesorado puede ver los materiales.' });

  var id = propiedad_('MATERIALES_CARPETA_ID');
  if (!id) return json({ ok: true, carpeta: '', archivos: [] });
  var q = "'" + id + "' in parents and trashed = false";
  var r = UrlFetchApp.fetch(
    DRIVE_API + '/files?q=' + encodeURIComponent(q) + '&orderBy=createdTime%20desc&pageSize=100' +
    '&fields=' + encodeURIComponent('files(id,name,mimeType,size,createdTime)') + '&supportsAllDrives=true&includeItemsFromAllDrives=true',
    { headers: cabeceraDrive_(), muteHttpExceptions: true }
  );
  if (r.getResponseCode() !== 200) return json({ ok: false, error: errorDrive_(r, 'No se han podido listar los materiales') });
  var archivos = (jsonDrive_(r).files || []).map(function (f) {
    return { id: f.id, nombre: f.name, mime: f.mimeType, tamano: Number(f.size) || 0, creado: f.createdTime, url: enlaceArchivo_(f.id) };
  });
  return json({ ok: true, carpeta: 'https://drive.google.com/drive/folders/' + id, archivos: archivos });
}

/* ------------------------------------------------------------------ */

function leerCabeceras(hoja) {
  if (hoja.getLastRow() === 0 || hoja.getLastColumn() === 0) return [];
  return hoja.getRange(1, 1, 1, hoja.getLastColumn()).getValues()[0].filter(String);
}

/* ------------------------------------------------------------------ */
/*  Progreso personal (sincronización entre dispositivos)              */
/* ------------------------------------------------------------------ */

/**
 * Valoraciones de flashcards y otros datos de estudio que el alumno quiere
 * ver igual en el móvil y en el ordenador. Viven en la pestaña oculta
 * `_Progreso` de la hoja de entregas, una fila por (correo, clave):
 *   · leerProgreso   — devuelve todas las claves de la sesión
 *   · guardarProgreso — escribe una clave; el correo sale de la sesión, así
 *                      que nadie puede leer ni escribir el progreso de otro
 * La fusión (qué valoración gana) la hace el cliente, que guarda una marca de
 * tiempo por tarjeta; el servidor solo almacena.
 */
var HOJA_PROGRESO = '_Progreso';
var CABECERAS_PROGRESO = ['correo', 'clave', 'valor', 'actualizadoEn'];
var CLAVE_PROGRESO_VALIDA = /^(flashcards_[a-z0-9_-]{1,40}|fir)$/;
var MAX_PROGRESO = 20000;

function hojaProgreso_() {
  var libro = SpreadsheetApp.openById(HOJA_ID);
  var hoja = libro.getSheetByName(HOJA_PROGRESO);
  if (!hoja) {
    hoja = libro.insertSheet(HOJA_PROGRESO);
    hoja.getRange(1, 1, 1, CABECERAS_PROGRESO.length).setValues([CABECERAS_PROGRESO]).setFontWeight('bold');
    hoja.setFrozenRows(1);
    hoja.hideSheet();
  }
  return hoja;
}

function leerProgreso(p) {
  var s = verificarSesion_(p.sesion);
  if (!s) return sesionInvalida_();

  var hoja = hojaProgreso_();
  var datos = hoja.getLastRow() < 2 ? [] : hoja.getRange(2, 1, hoja.getLastRow() - 1, 4).getValues();
  var progreso = {};
  datos.forEach(function (f) {
    if (String(f[0]) !== s.e) return;
    try { progreso[String(f[1])] = JSON.parse(String(f[2])); } catch (err) { /* fila corrupta: se ignora */ }
  });
  return json({ ok: true, progreso: progreso });
}

function guardarProgreso(p, e) {
  var s = verificarSesion_(p.sesion);
  if (!s) return sesionInvalida_();

  var d = cuerpoJson_(e);
  var clave = String(d.clave || '');
  if (!CLAVE_PROGRESO_VALIDA.test(clave)) return json({ ok: false, error: 'Clave de progreso no admitida.' });
  if (!d.valor || typeof d.valor !== 'object' || Array.isArray(d.valor)) {
    return json({ ok: false, error: 'El progreso debe ser un objeto.' });
  }
  var valor = JSON.stringify(d.valor);
  if (valor.length > MAX_PROGRESO) return json({ ok: false, error: 'El progreso es demasiado grande.' });

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var hoja = hojaProgreso_();
    var n = hoja.getLastRow() < 2 ? 0 : hoja.getLastRow() - 1;
    var claves = n ? hoja.getRange(2, 1, n, 2).getValues() : [];
    var fila = -1;
    for (var i = 0; i < claves.length; i++) {
      if (String(claves[i][0]) === s.e && String(claves[i][1]) === clave) { fila = i + 2; break; }
    }
    var ahora = new Date();
    if (fila === -1) hoja.appendRow([s.e, clave, valor, ahora]);
    else hoja.getRange(fila, 3, 1, 2).setValues([[valor, ahora]]);
    return json({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

/* ------------------------------------------------------------------ */
/* 9. Libros 3D docentes (claves AES-256-GCM)                          */
/* ------------------------------------------------------------------ */

var CLAVES_LIBROS_3D = {
  acetilcolina: 'LIBRO_CLAVE_ACETILCOLINA',
  noradrenalina: 'LIBRO_CLAVE_NORADRENALINA',
  gaba: 'LIBRO_CLAVE_GABA',
  opioides: 'LIBRO_CLAVE_OPIOIDES',
  angiotensina: 'LIBRO_CLAVE_ANGIOTENSINA'
};

/**
 * Devuelve la clave AES-256-GCM (Base64, 32 bytes) de un libro 3D docente.
 * Valida sesión firmada y rol profesor en CADA petición. Sin tokens extra.
 */
function libroClave(p, e) {
  var d = cuerpoJson_(e);
  var sesion = String(d.sesion || p.sesion || '');
  var s = verificarSesion_(sesion);
  if (!s) return sesionInvalida_();
  if (s.r !== 'profesor') {
    return json({
      ok: false,
      codigo: 'solo_docente',
      error: 'Acceso restringido al profesorado.'
    });
  }
  var libro = String(d.libro || p.libro || '').trim().toLowerCase();
  var prop = CLAVES_LIBROS_3D[libro];
  if (!prop) {
    return json({
      ok: false,
      codigo: 'libro_no_encontrado',
      error: 'Libro 3D no reconocido.'
    });
  }
  var clave = propiedad_(prop);
  if (!clave) {
    return json({
      ok: false,
      codigo: 'clave_no_configurada',
      error: 'La clave de este libro no está configurada en Script Properties (' + prop + ').'
    });
  }
  return json({ ok: true, libro: libro, clave: clave });
}

function json(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/* ------------------------------------------------------------------ */
/* 10. Exámenes privados (solo el correo autorizado, falla cerrado)    */
/* ------------------------------------------------------------------ */

/**
 * Propiedades de la secuencia de comandos (sin valor en el código):
 *   · EXAMENES_PRIVADOS_CORREOS — correos autorizados, separados por comas.
 *   · EXAMENES_PRIVADOS_CARPETA_ID — carpeta de Drive (no compartida por enlace)
 *                                    con los .md y la subcarpeta de imágenes.
 * Si falta cualquiera, o la sesión no es de uno de esos correos, se deniega.
 */
function examenesPrivadosAutorizado_(s) {
  if (!s || !s.e || s.i !== true || s.r !== 'profesor') return false;
  var lista = String(propiedad_('EXAMENES_PRIVADOS_CORREOS') || '').toLowerCase()
    .split(',').map(function (c) { return c.trim(); }).filter(String);
  if (!lista.length) return false;
  return lista.indexOf(String(s.e).toLowerCase()) !== -1;
}

function examenesPrivadosDenegado_() {
  return json({ ok: false, codigo: 'no_autorizado', error: 'Acceso no autorizado.' });
}

function examenesPrivados(p, e) {
  var d = cuerpoJson_(e);
  var s = verificarSesion_(String(d.sesion || p.sesion || ''));
  if (!s) return sesionInvalida_();
  if (!examenesPrivadosAutorizado_(s)) return examenesPrivadosDenegado_();
  var raiz = propiedad_('EXAMENES_PRIVADOS_CARPETA_ID');
  if (!raiz) return examenesPrivadosDenegado_();

  var op = String(d.op || p.op || 'lista');
  if (op === 'lista') {
    var docs = listarHijos_(raiz).filter(function (f) { return /\.md$/i.test(f.name); })
      .map(function (f) { return { id: f.id, nombre: f.name, tamano: Number(f.size) || 0 }; })
      .sort(function (a, b) { return a.nombre < b.nombre ? -1 : 1; });
    return json({ ok: true, documentos: docs });
  }
  if (op === 'imagenNombre') {
    var nom = String(d.nombre || p.nombre || '');
    if (!/^[A-Za-z0-9_.-]{1,100}$/.test(nom)) return json({ ok: false, error: 'Nombre no válido.' });
    var hijos = listarHijos_(raiz), cand = [];
    for (var h = 0; h < hijos.length; h++) {
      if (hijos[h].mimeType === 'application/vnd.google-apps.folder') {
        var sub = listarHijos_(hijos[h].id);
        for (var k = 0; k < sub.length; k++) if (sub[k].name === nom) cand.push(sub[k]);
      } else if (hijos[h].name === nom) cand.push(hijos[h]);
    }
    if (cand.length !== 1) return json({ ok: false, error: 'Imagen no encontrada.' });
    var f = cand[0], t = String(f.mimeType || '');
    if (t !== 'image/png' && t !== 'image/svg+xml' && t !== 'image/jpeg') return examenesPrivadosDenegado_();
    if ((Number(f.size) || 0) > 3 * 1024 * 1024) return json({ ok: false, error: 'Imagen demasiado grande.' });
    var ib = UrlFetchApp.fetch(DRIVE_API + '/files/' + f.id + '?alt=media&supportsAllDrives=true', { headers: cabeceraDrive_(), muteHttpExceptions: true });
    if (ib.getResponseCode() !== 200) return json({ ok: false, error: 'No se ha podido leer la imagen.' });
    return json({ ok: true, nombre: f.name, mime: t, base64: Utilities.base64Encode(ib.getContent()) });
  }
  var id = String(d.id || p.id || '');
  if (!/^[A-Za-z0-9_-]{10,80}$/.test(id)) return json({ ok: false, error: 'Identificador no válido.' });
  var meta = UrlFetchApp.fetch(DRIVE_API + '/files/' + id + '?fields=id,name,mimeType,size,parents,trashed&supportsAllDrives=true',
    { headers: cabeceraDrive_(), muteHttpExceptions: true });
  if (meta.getResponseCode() !== 200) return examenesPrivadosDenegado_();
  var m = jsonDrive_(meta);
  if (m.trashed || !dentroDeCarpeta_(m, raiz)) return examenesPrivadosDenegado_();

  if (op === 'leer') {
    if (!/\.md$/i.test(m.name || '')) return examenesPrivadosDenegado_();
    var r = UrlFetchApp.fetch(DRIVE_API + '/files/' + id + '?alt=media&supportsAllDrives=true', { headers: cabeceraDrive_(), muteHttpExceptions: true });
    if (r.getResponseCode() !== 200) return json({ ok: false, error: 'No se ha podido leer el documento.' });
    return json({ ok: true, nombre: m.name, texto: r.getContentText('UTF-8') });
  }
  if (op === 'imagen') {
    var tipo = String(m.mimeType || '');
    if (tipo !== 'image/png' && tipo !== 'image/svg+xml' && tipo !== 'image/jpeg') return examenesPrivadosDenegado_();
    if ((Number(m.size) || 0) > 3 * 1024 * 1024) return json({ ok: false, error: 'Imagen demasiado grande.' });
    var im = UrlFetchApp.fetch(DRIVE_API + '/files/' + id + '?alt=media&supportsAllDrives=true', { headers: cabeceraDrive_(), muteHttpExceptions: true });
    if (im.getResponseCode() !== 200) return json({ ok: false, error: 'No se ha podido leer la imagen.' });
    return json({ ok: true, nombre: m.name, mime: tipo, base64: Utilities.base64Encode(im.getContent()) });
  }
  return json({ ok: false, error: 'Operación no válida.' });
}

/** Resuelve imagen por nombre dentro de la subcarpeta de imágenes (img_tema7). */
function listarHijos_(carpetaId) {
  var q = "'" + carpetaId + "' in parents and trashed = false";
  var r = UrlFetchApp.fetch(DRIVE_API + '/files?q=' + encodeURIComponent(q) + '&pageSize=200&fields=' +
    encodeURIComponent('files(id,name,mimeType,size)') + '&supportsAllDrives=true&includeItemsFromAllDrives=true',
    { headers: cabeceraDrive_(), muteHttpExceptions: true });
  return r.getResponseCode() === 200 ? (jsonDrive_(r).files || []) : [];
}

/** El fichero debe colgar de la carpeta raíz o de una subcarpeta directa suya. */
function dentroDeCarpeta_(meta, raiz) {
  var padres = meta.parents || [];
  if (padres.indexOf(raiz) !== -1) return true;
  for (var i = 0; i < padres.length; i++) {
    var pm = UrlFetchApp.fetch(DRIVE_API + '/files/' + padres[i] + '?fields=parents&supportsAllDrives=true', { headers: cabeceraDrive_(), muteHttpExceptions: true });
    if (pm.getResponseCode() === 200 && (jsonDrive_(pm).parents || []).indexOf(raiz) !== -1) return true;
  }
  return false;
}
