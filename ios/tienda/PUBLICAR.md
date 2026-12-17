# Publicar pío 1.0 en la App Store

Estado al 17 de diciembre de 2026. El código, la ficha y la página de privacidad están listos; lo que falta se hace en App Store Connect y en la Mac mini, y es de quien tiene la cuenta.

## Lo que ya está

- App de iPhone en `ios/` (SwiftUI + WKWebView sobre https://pio.today): icono, arranque propio, micrófono pedido una vez, sonido por la bocina, vibración, pantalla sin conexión y solicitud de calificación.
- Identificador `today.pio.app`, equipo de firma `63KYXTKT5A`, versión 1.0, compilación 4. Ya declara que no usa cifrado propio y trae su archivo de privacidad (`Pio/PrivacyInfo.xcprivacy`).
- TestFlight: la cuenta «Macarena De Vargas» invitó a jerovargas@gmail.com a probar «pío: Learn by Speaking» el 26 de noviembre. No hay cambios de iPhone después de la compilación 4, así que esa misma puede ir a revisión.
- pio.today sirve la rama `codex/pio-reinicio-web` (Vercel, producción del 14 de diciembre), con el aviso de IA de terceros antes de la primera frase (regla 5.1.2) y la página https://pio.today/privacidad con contacto.
- Ficha en español e inglés, notas para el revisor y respuestas de privacidad: `FICHA.md`.

## Pasos

1. **Decidir la cuenta.** La app vive en la cuenta de desarrollador a nombre de Macarena De Vargas, y ese nombre sale como vendedor en la App Store. Si debe salir tu nombre o el de una empresa, hay que inscribir otra cuenta (USD 99 al año; como empresa, además, número D-U-N-S) y crear ahí la app, o publicar primero y luego transferirla.
2. **Revisar la cuenta en App Store Connect** (quien la tenga): membresía vigente, acuerdos aceptados y, para vender en la Unión Europea, la declaración de comerciante (si se declara comerciante, Apple publica dirección, teléfono y correo).
3. **Tomar capturas nuevas** en la Mac mini (ver `FICHA.md` › Capturas) y subirlas: 6.9", español (México) e inglés (EE. UU.).
4. **Llenar la ficha** con `FICHA.md`: nombre, subtítulo, texto promocional, descripción, palabras clave, URL de soporte y de privacidad, categorías, precio gratis, derechos de autor.
5. **Privacidad de la app**: datos de audio y otro contenido del usuario, no vinculados, sin rastreo, solo para la funcionalidad.
6. **Clasificación por edad**: contestar el cuestionario; ver la nota en `FICHA.md`.
7. **Elegir la compilación 4**, escribir las notas para el revisor y el contacto (nombre, teléfono y correo; no se publican).
8. **Enviar a revisión.** Es el último paso y lo da quien tiene la cuenta. Conviene elegir publicación manual para decidir el día de salida.

## Si Apple la rechaza

El riesgo conocido es la regla 4.2 (apps que son sobre todo una página web). El siguiente paso sería llevar a código nativo la grabación y la reproducción de voz, que ya existe a medias en `native/` (Expo), o la pantalla de clases.

Mientras la app esté en revisión, cualquier cambio en la rama de producción de pio.today cambia lo que ve el revisor. Lo prudente es no publicar cambios grandes en esos días.
