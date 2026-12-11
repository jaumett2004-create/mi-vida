# Lo que tienes que hacer tú (App) · 11 dic 2026

Cada paso son unos minutos. No hace falta hacerlos todos el mismo día. Marca ✅ cuando acabes.

## ☐ 1. Comprobar la página de invitar (5 min)
1. En el iPhone, abre **Safari** (la brújula azul).
2. Toca la barra de arriba (o de abajo) donde se escriben las webs, escribe `usadatum.pages.dev/invitar` y pulsa **Ir**.
3. Debe salir «Invitar» con los números de arriba y la lista de los siguientes.
   - La página recuerda la llave del contador si alguna vez lo abriste en Safari.
   - Si dice «Falta la llave»: busca el enlace del contador que te dio Claude (lleva `#` y letras al final),
     cópialo, pégalo en esa misma barra y cambia la palabra `contador` por `invitar` antes de pulsar Ir.
4. Truco: pulsa **Compartir → Añadir a pantalla de inicio** para tenerla como una app.
5. **No toques todavía «Escribir correo»**: es para cuando quieras invitar de verdad.

## ✅ 2. Probar la app en el iPhone (10 min) · hecho 11 dic 2026
Abre Datum y mira:
1. **Perfil → Ajustes**: debajo de «Privacidad» está «Términos de uso». Tócalo y mira que se abre.
2. **Ajustes → Tu cuenta → 📦 Descargar mis datos** → «Guardar en Archivos». Se guarda un archivo `datum-mis-datos-….json`.
3. Cierra sesión y toca «Crear cuenta» (sin crearla): abajo pone «Al crear tu cuenta aceptas los Términos y la Privacidad».
   Vuelve a entrar con tu cuenta.

## ☐ 3. Cuando quieras invitar a gente (2 min por persona)
1. Abre la página de invitar (paso 1).
2. En la primera persona, toca **✉️ Escribir correo**. Se abre el correo ya escrito.
3. En «De:», elige **usadatum.support@gmail.com**. Si tu correo personal sale ahí, cámbialo.
4. Mándalo.
5. Vuelve a la página y toca **✅ Ya lo he mandado**. Desde ahí cuentan sus 30 días.
6. Repite con la siguiente persona.

> Si el iPhone abre una app de correo que no es la tuya: Ajustes del iPhone → Apps → Gmail → «App de correo por omisión» → Gmail.

## ☐ 4. Si alguien escribe «me hice la cuenta con otro correo»
1. Entra en supabase.com → tu proyecto → **Table Editor** → `mi_vida_waitlist`.
2. Busca su fila por el correo con el que se apuntó.
3. Cambia `email` por el correo con el que creó la cuenta y guarda.
4. Dile que cierre sesión en la app y vuelva a entrar: le saldrá «⭐ Fundador Nº …» en Tu cuenta.
   Ojo: **1 plaza por persona**. No le des otra fila nueva.

## ☐ 5. Nunca hagas esto
- No borres filas de `mi_vida_waitlist` donde `founder` está marcado: la nube no te dejará, y está bien que no te deje.
- No compartas el enlace del contador ni el de invitar: llevan tu llave.
