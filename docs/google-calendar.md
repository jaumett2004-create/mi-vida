# Conectar Mi vida con Google Calendar (desde el iPad)

Tiempo: unos 10 minutos, una sola vez. **Es gratis**: no hace falta tarjeta ni activar la facturación.

## ¿Qué vamos a hacer?

Google solo deja que una app lea y escriba en tu calendario si esa app tiene una "llave" propia. Esa llave se llama **ID de cliente** y se crea en **Google Cloud** (la web de Google para desarrolladores). Vas a crear un proyecto pequeño, solo para ti, y a copiar esa llave en Mi vida.

Términos que vas a ver:

- **API** (interfaz de programación): la "puerta" por la que una app habla con Google Calendar.
- **OAuth**: el sistema de Google para pedirte permiso ("¿Dejas que Mi vida vea tu calendario?").
- **Usuario de prueba**: mientras tu proyecto esté "en pruebas", solo pueden usarlo las cuentas que apuntes. Ahí pondrás la tuya.

> Consejo: hazlo en **Safari**. Si algún menú no aparece, toca **aA** en la barra de direcciones → **Solicitar sitio web de escritorio**.

---

## Paso 1 · Entrar en Google Cloud

1. Abre **https://console.cloud.google.com** e inicia sesión con tu cuenta de Google (la del calendario que quieres conectar).
2. La primera vez te pedirá elegir país y aceptar las condiciones. Acepta.

## Paso 2 · Crear el proyecto

1. Arriba, al lado del logo de Google Cloud, toca el **selector de proyectos** (puede poner "Selecciona un proyecto").
2. Toca **Proyecto nuevo**.
3. Nombre: `Mi vida`. Deja lo demás como está y toca **Crear**.
4. Cuando termine (unos segundos), asegúrate de que arriba pone **Mi vida** como proyecto seleccionado.

## Paso 3 · Activar la API de Google Calendar

1. Toca el menú **☰** (arriba a la izquierda) → **APIs y servicios** → **Biblioteca**.
2. En el buscador escribe `Google Calendar API` y toca el resultado.
3. Toca **Habilitar**.

## Paso 4 · Pantalla de permiso (consentimiento)

Es la ventana que verás cuando Mi vida te pida permiso.

1. Menú **☰** → **APIs y servicios** → **Pantalla de consentimiento de OAuth**.
   (En algunas cuentas se llama **Google Auth Platform** y hay un botón **Empezar**.)
2. Rellena:
   - **Nombre de la aplicación**: `Mi vida`
   - **Correo de asistencia**: tu correo
3. **Público / Tipo de usuario**: elige **Externo**.
4. **Información de contacto**: tu correo otra vez.
5. Acepta la política de datos de usuario de Google y toca **Crear** (o **Guardar y continuar** hasta el final).
6. Ve a **Público** (o **Audience**) → **Usuarios de prueba** → **+ Add users / Añadir usuarios** → escribe **tu correo de Gmail** → **Guardar**.

No hace falta "publicar" ni "verificar" la app: en modo **Prueba** funciona para ti.

## Paso 5 · Crear el ID de cliente (la llave)

1. Menú **☰** → **APIs y servicios** → **Credenciales** (o **Clientes** en Google Auth Platform).
2. Toca **+ Crear credenciales** → **ID de cliente de OAuth**.
3. **Tipo de aplicación**: **Aplicación web**.
4. **Nombre**: `Mi vida web`.
5. En **Orígenes autorizados de JavaScript** toca **+ Añadir URI** y escribe exactamente:

   ```
   https://jaumett2004-create.github.io
   ```

   (sin `/mi-vida` y sin barra al final). Deja vacío "URIs de redirección".
6. Toca **Crear**.
7. Aparece una ventana con tu **ID de cliente**: un texto largo que termina en `.apps.googleusercontent.com`. Cópialo (botón de copiar). **No** necesitas el "secreto de cliente".

## Paso 6 · Pegarlo en Mi vida

1. Abre Mi vida → pestaña **Agenda** → botón **G** (arriba a la derecha).
   (También desde **Perfil → Ajustes → Google Calendar**.)
2. Pega el ID en el campo **ID de cliente** y toca **Guardar y conectar**.
3. Se abrirá la ventana de Google:
   - Elige tu cuenta.
   - Si sale **"Google no ha verificado esta aplicación"**, es normal (la app es tuya y está en pruebas): toca **Continuar**.
   - Marca el permiso del calendario y toca **Continuar / Permitir**.
4. Verás un aviso verde: **"Google Calendar sincronizado"**. Tus eventos de Google aparecen en gris en la agenda.

---

## Cómo funciona la sincronización

- **De Google a Mi vida**: se leen tus eventos de 2 semanas atrás a 3 meses vista. Salen en gris y son de solo lectura.
- **De Mi vida a Google**: si dejas activada la opción "Enviar a Google los eventos que crees en la app", cada evento que crees, muevas o borres en la app se copia a tu calendario principal. Si luego lo mueves en Google, la app también se actualiza.
- **Recordatorios**: en Agenda → ⏰ puedes enviarlos a Google Calendar como eventos semanales con aviso.
- El permiso de Google dura **1 hora**. Después, al tocar **Conectar y sincronizar**, Google te lo vuelve a pedir (normalmente con un solo toque).

## Si algo falla

| Mensaje | Qué hacer |
|---|---|
| `idpiframe_initialization_failed` o "origin not allowed" | Revisa el paso 5.5: el origen debe ser exactamente `https://jaumett2004-create.github.io`. Los cambios pueden tardar unos minutos. |
| `access_denied` | Tu correo no está en **Usuarios de prueba** (paso 4.6). |
| "Has cerrado la ventana de Google" | Vuelve a tocar **Conectar y sincronizar** y termina el proceso en la ventana de Google. |
| La ventana de Google no vuelve a la app (desde el icono de la pantalla de inicio) | Cuéntamelo: en algunas versiones de iOS las ventanas emergentes de las apps instaladas se comportan distinto y lo adaptaría. |

Tus datos no pasan por ningún servidor de Mi vida: la app habla directamente con Google desde tu iPad.
