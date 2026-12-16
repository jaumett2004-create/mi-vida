# Inspiración: pestañas «Liquid Glass» + contador que rueda (16 dic 2026)

Fuente: la misma librería de https://liquidglass.onemorethink.dev/docs (ver `liquidglass-boton-accion.md`).

## Qué hace
- Un selector **Día · Semana · Mes · Año**. La parte elegida es una **lente de cristal** que se desliza
  (tocando o arrastrando) y **curva las letras** por las que pasa.
- Encima, una cifra grande («52,1 km») que **rueda dígito a dígito** al cambiar de opción, como un cuentakilómetros.
- En móviles muy estrechos (menos de 360 px) usa la versión pequeña para que quepa.

## Relación con nuestra maqueta
- Ya tenemos algo parecido: el selector **Día | Semana** de Agenda (con la píldora que se desliza) y los
  **números que ruedan** (odómetro). Esto serviría para darles el acabado de cristal y permitir arrastrar la píldora.
- Lugares donde encajaría: Agenda (Día/Semana), Dinero o Sueño (Semana/Mes/Año), Estadísticas en Tú.

## Ojo
- Solo es el ejemplo de uso: `GlassTabs` y `GlassCounter` son piezas de la librería que **no** están aquí.
- Es React; Datum no usa React. Se recrearía a mano.
- En el iPhone (Safari) el efecto de «curvar» lo de debajo no funciona en webs; el deslizamiento, el brillo y los números que ruedan sí.

## Código (tal cual lo pegó el usuario)
```tsx
import { useState, useSyncExternalStore } from 'react'

import { GlassTabs } from '@/components/liquid-glass'
import { GlassCounter } from '@/components/liquid-glass/glass-counter'

const distance = { day: 8.4, week: 52.1, month: 214, year: 2480 }

// On a phone under 360px the four large segments are wider than the screen: the small ones fit.
const NARROW = '(max-width: 359px)'
const watchNarrow = (change: () => void) => {
  const query = matchMedia(NARROW)
  query.addEventListener('change', change)
  return () => query.removeEventListener('change', change)
}

// Click or drag: the selection slides as a lens that bends the labels it passes.
// The figure rolls to its new value: GlassCounter turns each digit on a drum (it ships with the kit).
export default function Demo() {
  const [range, setRange] = useState<keyof typeof distance>('week')
  const narrow = useSyncExternalStore(watchNarrow, () => matchMedia(NARROW).matches, () => false)
  return (
    <div className="flex flex-col items-center gap-8">
      <div className="text-center">
        <p className="text-6xl font-semibold tracking-tight text-neutral-900 tabular-nums dark:text-white">
          <GlassCounter value={distance[range]} locales="en-US" />
          <span className="ml-1.5 text-2xl font-medium text-neutral-500">km</span>
        </p>
        <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">Distance this {range}</p>
      </div>
      <GlassTabs
        aria-label="Range"
        size={narrow ? 'sm' : 'lg'}
        value={range}
        onValueChange={setRange}
        options={[
          { value: 'day', label: 'Day' },
          { value: 'week', label: 'Week' },
          { value: 'month', label: 'Month' },
          { value: 'year', label: 'Year' },
        ]}
      />
    </div>
  )
}
```
