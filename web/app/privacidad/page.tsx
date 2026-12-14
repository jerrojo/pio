import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = {
  title: "pío · Privacidad",
  description: "Qué hace pío con tu voz y tus datos.",
  robots: { index: true, follow: true },
};
// The privacy policy, in plain words, in Spanish and in English. It describes
// what the code really does; change it whenever that changes.
export default function Privacy() {
  return (
    <div className="app-shell">
      <main className="policy">
        <p>
          <Link href="/">← pío</Link>
        </p>
        <h1>Privacidad</h1>
        <p className="policy-date">Vigente desde el 14 de diciembre de 2026.</p>
        <p>
          pío es una app para practicar idiomas hablando. No pide cuenta, no
          muestra anuncios y no te rastrea.
        </p>
        <h2>Tu voz</h2>
        <p>
          El micrófono solo se enciende cuando tocas Hablar y se apaga al
          pausar, al quedarte en silencio o al salir de la app. Cada cosa que
          dices se envía a nuestro servidor para entenderla y contestarte:
        </p>
        <ul>
          <li>
            El audio va a ElevenLabs, que lo convierte en texto y revisa qué tan
            claro se entendió cada palabra. ElevenLabs también genera la voz de
            pío.
          </li>
          <li>
            El texto, y el audio de una palabra suelta que no salió, van a
            OpenAI para traducir, conversar y darte un consejo de pronunciación.
          </li>
        </ul>
        <p>
          pío no guarda tus grabaciones ni las asocia a tu identidad. Esos
          proveedores las procesan en nuestro nombre y bajo sus propias
          políticas.
        </p>
        <h2>Tu permiso</h2>
        <p>
          Antes de tu primera frase, pío te dice que tu voz y lo que dices se
          envían a ElevenLabs y OpenAI, servicios de inteligencia artificial de
          terceros, y te pide aceptarlo al tocar Empezar. Si no quieres, no
          empieces: nada se envía hasta que tocas Hablar. Puedes dejar de usar
          pío cuando quieras; al borrar la app o los datos del navegador se
          borra todo lo que pío guardó en tu dispositivo.
        </p>
        <h2>Lo que queda registrado</h2>
        <p>
          Para encontrar y corregir fallas, el servidor anota por poco tiempo
          datos técnicos de cada turno: cuánto tardó, el texto que se entendió y
          qué tan clara salió cada palabra. No anota tu nombre, tu correo ni tu
          ubicación, y no hay base de datos de usuarios.
        </p>
        <h2>Lo que se queda en tu dispositivo</h2>
        <p>
          Tus idiomas, tus estrellas, las frases pendientes y las que repasas se
          guardan solo en tu dispositivo. Se borran al borrar los datos de la
          app o del navegador.
        </p>
        <h2>Lo que no hacemos</h2>
        <p>
          No vendemos datos, no usamos publicidad ni herramientas de
          seguimiento, y no usamos tu voz para identificarte. pío no está
          dirigido a menores de 13 años.
        </p>
        <h2>Contacto</h2>
        <p>
          Para dudas, ayuda con la app o cualquier pregunta sobre tus datos,
          escribe a{" "}
          <a href="mailto:jerovargas@gmail.com">jerovargas@gmail.com</a>.
        </p>
        <h2>Cambios</h2>
        <p>
          Si cambia lo que pío hace con tus datos, esta página cambia primero y
          se actualiza la fecha de arriba.
        </p>

        <h1 lang="en">Privacy</h1>
        <div lang="en">
          <p className="policy-date">Effective 14 December 2026.</p>
          <p>
            pío is an app for practising languages by speaking. It asks for no
            account, shows no ads and does not track you.
          </p>
          <h2>Your voice</h2>
          <p>
            The microphone only turns on when you tap Speak, and turns off when
            you pause, stay silent or leave the app. Everything you say is sent
            to our server to understand it and answer you:
          </p>
          <ul>
            <li>
              The audio goes to ElevenLabs, which turns it into text and checks
              how clearly each word came through. ElevenLabs also generates
              pío&apos;s voice.
            </li>
            <li>
              The text, and the audio of a single word that did not come out, go
              to OpenAI to translate, chat and give you a pronunciation tip.
            </li>
          </ul>
          <p>
            pío does not keep your recordings or link them to your identity.
            Those providers process them on our behalf and under their own
            policies.
          </p>
          <h2>Your permission</h2>
          <p>
            Before your first phrase, pío tells you that your voice and what you
            say are sent to ElevenLabs and OpenAI, third-party AI services, and
            asks you to agree by tapping Start. If you would rather not, do not
            start: nothing is sent until you tap Speak. You can stop using pío
            at any time; deleting the app or the browser&apos;s data erases
            everything pío stored on your device.
          </p>
          <h2>What is logged</h2>
          <p>
            To find and fix problems, the server briefly logs technical data
            about each turn: how long it took, the text that was understood and
            how clearly each word came through. It does not log your name, email
            or location, and there is no user database.
          </p>
          <h2>What stays on your device</h2>
          <p>
            Your languages, your stars and your pending phrases are stored only
            on your device. They are erased when you erase the app&apos;s or the
            browser&apos;s data.
          </p>
          <h2>What we do not do</h2>
          <p>
            We do not sell data, use advertising or tracking tools, or use your
            voice to identify you. pío is not directed at children under 13.
          </p>
          <h2>Contact</h2>
          <p>
            For questions, help with the app or anything about your data, write
            to <a href="mailto:jerovargas@gmail.com">jerovargas@gmail.com</a>.
          </p>
          <h2>Changes</h2>
          <p>
            If what pío does with your data changes, this page changes first and
            the date above is updated.
          </p>
        </div>
      </main>
    </div>
  );
}
