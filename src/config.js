// Configuración de la nube (Supabase). La "url" y la clave pública ("publishable" / "anon")
// están pensadas para ir dentro de la app: no dan acceso a nada sin iniciar sesión, y cada
// usuario solo ve sus propios datos (lo impone la base de datos con la regla "cada uno lo suyo").
// NUNCA pongas aquí la clave secreta (sb_secret_… o service_role).
// Dirección nueva de la app. MOVED se pone en true cuando ya se haya comprobado que funciona:
// entonces la dirección vieja (github.io) enseña «Konsta se ha mudado». Ver docs/app/mudanza.md.
export const HOME = 'https://konsta-app.pages.dev/';
export const MOVED = import.meta.env?.VITE_MOVED === '1' || false;
export const isOldHome = (host) => /\.github\.io$/.test(host);

export const CLOUD = {
  url: import.meta.env?.VITE_SUPABASE_URL || 'https://fbhkpswrmqqrnkzxwyks.supabase.co',
  key: import.meta.env?.VITE_SUPABASE_KEY || 'sb_publishable_vH5aMK2kb_pFFkm3ftRsng_lZ5cL0je',
};
