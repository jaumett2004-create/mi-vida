// Configuración de la nube (Supabase). La "url" y la clave "anon public" están pensadas
// para ir dentro de la app: no dan acceso a nada sin iniciar sesión, y cada usuario solo
// ve sus propios datos (lo impone la base de datos). NUNCA pongas aquí la clave "service_role".
export const CLOUD = {
  url: import.meta.env?.VITE_SUPABASE_URL || '',
  key: import.meta.env?.VITE_SUPABASE_KEY || '',
};
