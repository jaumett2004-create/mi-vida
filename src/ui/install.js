// Cómo poner Konsta en la pantalla de inicio, con dibujos. En iPhone y iPad es la única forma de tener avisos.
import { openSheet, closeSheet } from './dom.js';

export const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes('Macintosh') && 'ontouchend' in document);
export const installed = () => !!window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone === true;
/** Navegador de dentro de otra app (Instagram, Gmail…): desde ahí no se puede instalar. */
export const inApp = () => /Instagram|FBAN|FBAV|TikTok|musical_ly|GSA\/|Line\//i.test(navigator.userAgent);

let native = null; // Android y ordenador: el navegador deja instalarla con un botón
globalThis.addEventListener?.('beforeinstallprompt', (e) => {
  e.preventDefault();
  native = e;
});

/** Android y ordenador: el botón de instalar del propio navegador, si lo ofrece. */
export const installPrompt = () => native;

const svg = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const SHARE = svg('<path d="M12 15V3.5M8 7.2l4-3.9 4 3.9"/><path d="M7.5 10.5H6a1.5 1.5 0 00-1.5 1.5v7A1.5 1.5 0 006 20.5h12a1.5 1.5 0 001.5-1.5v-7a1.5 1.5 0 00-1.5-1.5h-1.5"/>');
const PLUS = svg('<rect x="4" y="4" width="16" height="16" rx="4.5"/><path d="M12 8.5v7M8.5 12h7"/>');
const DOTS = svg('<path d="M12 5.5v.01M12 12v.01M12 18.5v.01" stroke-width="3"/>');
const ICON = '<img src="./icons/konsta-icon-192.png" alt="">';

export async function openInstall() {
  // en el móvil, la misma guía con dibujos de la bienvenida
  if (!installed()) {
    const { showInstall } = await import('./welcome.js');
    closeSheet();
    if (showInstall({ again: true })) return;
  }
  const ios = isIOS();
  const steps = ios
    ? [...(inApp() ? [[svg('<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>'), 'Abre esta página en <b>Safari</b>', 'Desde Instagram o Gmail no se puede']] : []),
      [SHARE, 'Toca <b>Compartir</b>', 'Abajo en el iPhone, arriba en el iPad. Si no lo ves, está dentro de los tres puntos'],
      [PLUS, 'Elige <b>Añadir a pantalla de inicio</b>', 'Baja un poco en la lista para encontrarlo'],
      [ICON, 'Abre Konsta desde su icono', 'Entra con tu mismo correo y tendrás tus datos']]
    : [[DOTS, 'Abre el <b>menú del navegador</b>', 'Los tres puntos de arriba'], [PLUS, 'Elige <b>Instalar</b> o <b>Añadir a pantalla de inicio</b>', ''], [ICON, 'Abre Konsta desde su icono', 'Entra con tu mismo correo y tendrás tus datos']];
  const box = openSheet({
    title: installed() ? 'Ya la tienes instalada' : 'Ponla en tu pantalla de inicio',
    footer: false,
    body: `<div class="ins"><p>${installed() ? 'La estás usando desde su icono. Así se hace en otro aparato:' : 'Se abre a pantalla completa y puede mandarte avisos.'}</p>
      ${steps.map(([i, t, s], n) => `<div class="ins-s"><i>${i}</i><span><b class="n">${n + 1}</b> ${t}${s ? `<small>${s}</small>` : ''}</span></div>`).join('')}
      ${native && !installed() ? '<button type="button" class="btn primary" data-native>Instalar ahora</button>' : ''}</div>`,
  });
  box.querySelector('[data-native]')?.addEventListener('click', () => native?.prompt?.());
}
