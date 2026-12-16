/**
 * Vista docente privada del Tema 7: tests, flashcards y podcast.
 *
 * El contenido NO está en el repositorio ni en la web. Vive en dos ficheros de
 * una carpeta privada de Drive (sin enlace compartido) y este script solo los
 * entrega a la sesión del profesor titular.
 *
 * Fichero aparte para no pisar Codigo.gs al pegar: usa de Codigo.gs
 * `verificarSesion_`, `sesionInvalida_`, `cuerpoJson_`, `propiedad_` y `json`.
 *
 * Alta (una vez, en el proyecto de Apps Script):
 *   1. Pega este fichero como TemaPrivado.gs.
 *   2. En `manejar` de Codigo.gs, junto a las demás acciones, añade:
 *        if (accion === 'temaPrivado') return temaPrivado(cuerpoJson_(e));
 *      (y 'temaPrivado' en la lista `acciones` si quieres verla en el GET de estado).
 *   3. Propiedades del script (Configuración del proyecto → Propiedades):
 *        TEMA7_PRIVADO_JSON_ID  id del fichero JSON del Tema 7 en Drive
 *        TEMA7_PRIVADO_MP3_ID   id del MP3 del podcast del Tema 7 en Drive
 *        TEMA9_PRIVADO_MP3_ID   id del MP3 del podcast del Tema 9 en Drive
 *   4. Gestionar implementaciones → ✏️ → Nueva versión (nunca «Nueva implementación»).
 *
 * Falla cerrado: con la sesión inválida responde lo de siempre (`sesionInvalida_`);
 * con una sesión válida, cualquier fallo (no titular, ids sin configurar, error de
 * Drive, operación desconocida) devuelve la misma respuesta `no_disponible`.
 *
 * Nombres propios con prefijo temaPriv para no chocar con los del script vivo.
 * Usa del vivo solo: verificarSesion_, sesionInvalida_, propiedad_, json,
 * cuerpoJson_ (en la ruta), examenesPrivadosAutorizado_, DRIVE_API y
 * cabeceraDrive_. Lee Drive con la API REST (UrlFetchApp), como el vivo: no usa
 * DriveApp ni pide ámbitos nuevos.
 *
 * Operaciones (POST, cuerpo JSON { op, sesion, ... }):
 *   datos                 → { ok, datos: <contenido del JSON del tema 1-8> }
 *   audioInfo             → { ok, tamano, trozos }   (tema-07 por defecto; acepta temaId tema-07|tema-09)
 *   audioTrozo { n }      → { ok, n, base64 }   (trozos de 1 MiB; mismo temaId que audioInfo)
 */

var temaPrivTrozo_ = 1048576;

/** Bytes o texto de un fichero de Drive por la API REST; null si la respuesta no es 200. */
function temaPrivLeer_(id) {
  var r = UrlFetchApp.fetch(DRIVE_API + '/files/' + encodeURIComponent(id) + '?alt=media&supportsAllDrives=true', {
    headers: cabeceraDrive_(),
    muteHttpExceptions: true
  });
  return r.getResponseCode() === 200 ? r : null;
}

function temaPrivDenegado_() {
  return json({ ok: false, codigo: 'no_disponible', error: 'No disponible.' });
}

/**
 * PUNTO ÚNICO Y AISLADO de la decisión «¿es el titular?». Reutiliza la puerta de
 * `examenesPrivados` del script vivo (`examenesPrivadosAutorizado_`: sesión de
 * profesor institucional cuyo correo figura en la propiedad
 * EXAMENES_PRIVADOS_CORREOS). Esta acción no tiene lista ni propiedad de titular
 * propias. Si esa función no existe en el proyecto, falla cerrado.
 */
function esTitularTemaPrivado_(s) {
  return (typeof examenesPrivadosAutorizado_ === 'function') && examenesPrivadosAutorizado_(s) === true;
}

function temaPrivado(p) {
  var s = verificarSesion_(p.sesion);
  if (!s) return sesionInvalida_();
  if (!esTitularTemaPrivado_(s)) return temaPrivDenegado_();

  var op = String(p.op || '');
  try {
    if (op === 'datos') {
      // Tema pedido: tema-01 .. tema-08 (por defecto el 7). Cada uno tiene su propiedad TEMAn_PRIVADO_JSON_ID.
      var temaPedido = String(p.temaId || 'tema-07');
      var mT = /^tema-0([1-8])$/.exec(temaPedido);
      if (!mT) return temaPrivDenegado_();
      var idJson = propiedad_('TEMA' + mT[1] + '_PRIVADO_JSON_ID');
      if (!idJson) return temaPrivDenegado_();
      var rj = temaPrivLeer_(idJson);
      if (!rj) return temaPrivDenegado_();
      var texto = rj.getContentText('UTF-8').trim();
      if (texto.charAt(0) !== '{') return temaPrivDenegado_();
      // Se compone el JSON a mano: evita parsear y volver a serializar ~1 MB
      return ContentService.createTextOutput('{"ok":true,"datos":' + texto + '}')
        .setMimeType(ContentService.MimeType.JSON);
    }

    if (op === 'audioInfo' || op === 'audioTrozo') {
      // Audio privado por tema: Tema 7 (historico) y Tema 9. Si la peticion no
      // trae `temaId` se sirve el Tema 7, que es lo que hace el frontend vivo:
      // comportamiento existente intacto. Cualquier otro tema falla cerrado.
      var temaAudio = String(p.temaId || 'tema-07');
      var mA = /^tema-0([79])$/.exec(temaAudio);
      if (!mA) return temaPrivDenegado_();
      var idMp3 = propiedad_('TEMA' + mA[1] + '_PRIVADO_MP3_ID');
      if (!idMp3) return temaPrivDenegado_();
      var rm = temaPrivLeer_(idMp3);
      if (!rm) return temaPrivDenegado_();
      var bytes = rm.getContent();
      var trozos = Math.ceil(bytes.length / temaPrivTrozo_);
      if (op === 'audioInfo') return json({ ok: true, tamano: bytes.length, trozos: trozos });
      var n = Number(p.n);
      if (!(n >= 0 && n < trozos) || n !== Math.floor(n)) return temaPrivDenegado_();
      var parte = bytes.slice(n * temaPrivTrozo_, (n + 1) * temaPrivTrozo_);
      return json({ ok: true, n: n, base64: Utilities.base64Encode(parte) });
    }
  } catch (err) {
    return temaPrivDenegado_();
  }
  return temaPrivDenegado_();
}
