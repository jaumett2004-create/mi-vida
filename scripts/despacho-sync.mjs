// Pasa los vídeos programados por Marketing (docs/marketing/videos-programados.json) al friso del Despacho.
// Lo lanza GitHub (workflow «Vídeos al Despacho»). Escribe el SQL en la salida; el workflow lo manda a Supabase.
//  · vídeo nuevo → se crea, «programado» (o «publicado» si su hora ya pasó)
//  · vídeo que ya estaba → se actualizan título, día y hora; estado, nota y campaña los decide el usuario
//  · si ya pasó su hora y seguía «programado» → «publicado»
//  · si el usuario lo quitó en el Despacho, no vuelve
// Cada vídeo se reconoce por su marca «ref» (su id fijo + red), que el robot conserva al cambiarlo.
import { readFileSync } from 'node:fs';
const NETS = ['tiktok', 'instagram', 'youtube'];
const DAY = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const HOUR = /^([01]\d|2[0-3]):[0-5]\d$/;
const EMAIL = /[^\s@]+@[^\s@]+\.[^\s@]{2,}/;
const slug = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

export function rows(list) {
  const out = [], seen = new Set();
  for (const v of list.videos || []) {
    const titulo = String(v.titulo || '').trim().slice(0, 160);
    const id = slug(String(v.id || ''));
    if (!id) throw new Error(`Falta el id del vídeo: ${JSON.stringify(v)}`);
    if (seen.has(id)) throw new Error(`Hay dos vídeos con el id «${id}».`);
    seen.add(id);
    if (!titulo || !DAY.test(v.dia) || (v.hora && !HOUR.test(v.hora))) throw new Error(`Vídeo mal escrito: ${JSON.stringify(v)}`);
    if (EMAIL.test(JSON.stringify(v))) throw new Error('En la lista de vídeos no puede haber correos.');
    const redes = v.redes === 'todas' || !v.redes ? NETS : [].concat(v.redes);
    for (const red of redes) {
      if (!NETS.includes(red)) throw new Error(`Red desconocida: ${red}`);
      const hora = (v.horas && v.horas[red]) || v.hora || null;
      if (hora && !HOUR.test(hora)) throw new Error(`Hora mal escrita: ${hora}`);
      out.push({ ref: `mkt:${id}:${red}`, titulo, red, dia: v.dia, hora });
    }
  }
  return out;
}

export function sql(list) {
  const json = JSON.stringify(rows(list));
  if (json.includes('$j$')) throw new Error('Texto no permitido.');
  return `do $$
declare r jsonb; ex record; pasado boolean;
begin
  for r in select * from jsonb_array_elements($j$${json}$j$::jsonb) loop
    pasado := ((r->>'dia') || ' ' || coalesce(r->>'hora', '23:59'))::timestamp < (now() at time zone 'Europe/Madrid');
    select id, data, deleted_at into ex from public.mi_vida_desk where kind = 'video' and data->>'ref' = r->>'ref' order by created_at limit 1;
    if not found then
      insert into public.mi_vida_desk (kind, data) values ('video', jsonb_build_object(
        'titulo', r->>'titulo', 'red', r->>'red', 'dia', r->>'dia', 'hora', r->'hora',
        'estado', case when pasado then 'publicado' else 'programado' end, 'campana', null, 'nota', 'Programado por Marketing', 'ref', r->>'ref'));
    elsif ex.deleted_at is null then
      update public.mi_vida_desk set updated_at = now(), data = ex.data
        || jsonb_build_object('titulo', r->>'titulo', 'dia', r->>'dia', 'hora', r->'hora')
        || case when pasado and ex.data->>'estado' = 'programado' then '{"estado": "publicado"}'::jsonb else '{}'::jsonb end
      where id = ex.id and (ex.data->>'titulo' is distinct from r->>'titulo' or ex.data->>'dia' is distinct from r->>'dia'
        or ex.data->'hora' is distinct from r->'hora' or (pasado and ex.data->>'estado' = 'programado'));
    end if;
  end loop;
end $$;`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  process.stdout.write(sql(JSON.parse(readFileSync('docs/marketing/videos-programados.json', 'utf8'))));
}
