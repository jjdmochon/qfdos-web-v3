const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {test} = require('node:test');
const vm = require('node:vm');

const fuente = readFileSync(join(__dirname, '../google-apps-script/Codigo.gs'), 'utf8');
const fecha = '2026-12-17T12:30:02.393Z';
const original = {
  topics: [{ id: 'tema-09', audioPodcastUrl: 'original.mp3' }, { id: 'tema-10', testDisponible: false }],
  announcements: [{ id: 'original', title: 'Aviso anterior', content: 'Dejar intacto' }],
  glossary: [{ id: 'def', title: 'Definición' }], resourceLinks: [{ id: 'libro' }], extra: { futuro: true }
};
const a = { id: 'ann_1797705600001', title: 'Aviso sintético T9', content: 'Texto 9', date: '19 de diciembre',
  priority: 'normal', linkUrl: 'https://example.invalid/curso/#/tema-09', linkLabel: 'Ver tema' };
const b = { ...a, id: 'ann_1797705600002', title: 'Aviso sintético T10', content: 'Texto 10',
  imageFit: 'contain', imageUrl: 'data:image/jpeg;base64,' + '/9j/' + 'A'.repeat(282828), linkUrl: 'https://example.invalid/curso/#/tema-10' };
function fixture(copia = original, capacidad = 3) {
  let filas = copia === null ? [] : [[0, JSON.stringify(copia), fecha]];
  let escrituras = 0, lock = false, fluido = false, ids = [];
  const hoja = {
    getLastRow: () => filas.length + 1,
    getMaxRows: () => capacidad,
    insertRowsAfter: (at, count) => { assert.ok(lock); assert.equal(at, capacidad); capacidad += count; },
    getRange: (r,c,n,w) => {
      assert.equal(r,2); assert.equal(c,1); assert.equal(w,3);
      return {
        getValues: () => filas.map(f=>[...f]),
        setValues: vs => { assert.ok(lock); assert.equal(vs.length,n); assert.ok(vs.length<capacidad); filas = vs.map(f=>[...f]); escrituras++; }
      };
    }
  };
  const ctx = vm.createContext({ SpreadsheetApp: { openById: () => ({
    getSheetByName: () => copia === null ? null : hoja,
    deleteSheet: () => assert.fail('No debe borrar la hoja'),
    insertSheet: () => assert.fail('No debe crear otra hoja')
  }), flush: () => { assert.ok(lock); fluido=true; } }, LockService: { getScriptLock: () => ({
    waitLock: () => { assert.equal(lock,false); lock=true; }, releaseLock: () => { assert.ok(lock); lock=false; }
  }) } });
  vm.runInContext(fuente, ctx);
  Object.assign(ctx,{ json: x=>JSON.stringify(x), verificarSesion_: token => { ids.push(token); return token === 'docente-fixture' ? {r:'profesor'} : token === 'alumno-fixture' ? {r:'estudiante'} : null; },
    sesionInvalida_: ()=>'{"ok":false,"error":"sesion_invalida"}', obtenerClavePublicacion_:()=> 'clave-fixture' });
  const post = override => JSON.parse(ctx.doPost({ parameter: {accion:'publicarAvisosNuevos'}, postData:{ contents: JSON.stringify({sesion:'docente-fixture',clave:'clave-fixture',avisos:[a,b],...override}) } }));
  return { post, ctx, lectura:()=>JSON.parse(ctx.leerContenido()), estado:()=>({escrituras,fluido,lock,ids,capacidad}) };
}

test('añade solo dos avisos y su imagen; conserva snapshot, fecha, otros avisos y campos nuevos', () => {
  const f = fixture();
  assert.deepEqual(f.post(), {ok:true,publicados:[a.id,b.id],anadidos:2});
  assert.deepEqual(f.lectura(), {ok:true,vacio:false,publicadoEn:fecha,contenido:{...original,announcements:[a,b,...original.announcements]}});
  assert.deepEqual(f.estado(), {escrituras:1,fluido:true,lock:false,ids:['docente-fixture'],capacidad:8});
});
test('reintento exacto idempotente aun con distinto orden de claves', () => {
  const f=fixture(); assert.ok(f.post().ok);
  const invertido=Object.fromEntries(Object.entries(b).reverse());
  assert.deepEqual(f.post({avisos:[a,invertido]}),{ok:true,publicados:[a.id,b.id],anadidos:0});
  assert.equal(f.estado().escrituras,1);
});
test('la misma sesión docente y clave siguen siendo necesarias', () => {
  const f=fixture();
  for(const override of [{sesion:''},{sesion:'alumno-fixture'},{clave:''},{clave:'incorrecta'}]) assert.equal(f.post(override).ok,false);
  assert.equal(f.estado().escrituras,0);
});
test('rechaza otros campos del curso y descarta cambios a Historias', () => {
  const f=fixture();
  for (const override of [{topics:[]},{glossary:[]},{resourceLinks:[]},{avisos:[a,{...b,enHistorias:true}]},{avisos:[a,{...b,temaId:'tema-10'}]}]) {
    assert.equal(f.post(override).ok,false);
  }
  assert.equal(f.estado().escrituras,0);
});
test('conflictos de ID o título y duplicados cancelan el lote completo', () => {
  const f=fixture();
  for(const avisos of [[a,a],[a,{...b,title:a.title}],[a,{...b,title:original.announcements[0].title}]]) assert.equal(f.post({avisos}).ok,false);
  assert.equal(f.estado().escrituras,0);
  assert.ok(f.post().ok); assert.equal(f.post({avisos:[a,{...b,content:'Otra versión'}]}).ok,false);
  assert.equal(f.estado().escrituras,1);
});
test('no puede iniciar un snapshot ni guardar sobre un estado desconocido', () => {
  for(const inicial of [null,{...original,announcements:null},{...original,topics:null},{...original,announcements:[null]}]) {
    const f=fixture(inicial); assert.equal(f.post().ok,false); assert.equal(f.estado().escrituras,0); assert.equal(f.estado().lock,false);
  }
});
test('no recibe la publicación por GET ni acepta formatos de imagen no previstos', () => {
  const f=fixture();
  const r=JSON.parse(f.ctx.doGet({parameter:{accion:'publicarAvisosNuevos',sesion:'docente-fixture',clave:'clave-fixture'}}));
  assert.equal(r.ok,false);
  for (const imageUrl of ['data:image/svg+xml;base64,AAAA','//example.invalid/a.jpg','http://example.invalid/a.jpg']) {
    assert.equal(f.post({avisos:[a,{...b,imageUrl}]}).ok,false);
  }
  assert.equal(f.estado().escrituras,0);
});

test('no convierte texto de los trozos en fórmula ni corta un carácter Unicode', () => {
  const f=fixture();
  for(const valor of ['='.repeat(45018), "'inicio", '🧪inicio']) {
    const raw='{"texto":"'+'x'.repeat(44990)+valor+'"}';
    const trozos=f.ctx.trocearContenido_(raw,fecha,true);
    if (valor.length > 45000) assert.equal(trozos,null);
    else {
      assert.equal(trozos.map(r=>r[1]).join(''),raw);
      assert.ok(trozos.every(r=>!/^['=+-]/.test(r[1]) && !/^[\uDC00-\uDFFF]/.test(r[1])));
    }
  }
});

test('mostrar portada completa es optativo y solo se acepta con una imagen', () => {
  const f=fixture();
  assert.equal(f.post({avisos:[{...a,imageFit:'contain'}]}).ok,false);
  assert.equal(f.post({avisos:[{...b,imageFit:'stretch'}]}).ok,false);
  assert.equal(f.estado().escrituras,0);
  assert.equal(f.post().ok,true);
  assert.equal(f.lectura().contenido.announcements[1].imageFit,'contain');
  assert.equal('imageFit' in f.lectura().contenido.announcements[0],false);
  assert.equal('imageFit' in f.lectura().contenido.announcements[2],false);
});
