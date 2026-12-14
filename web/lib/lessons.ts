import { base, type Locale } from "./domain.ts";

// Short classes written by hand: a few words of a scene, the phrases that use
// them, and the scene itself to say them from memory. Every line says the
// same thing in each language, so any pair of languages can take the class.
// They are taken in this order, which is also their number.
type Line = Record<string, string>;
type Lesson = {
  id: string;
  icon: string;
  title: Line;
  // `icon` is a small picture of what is said. `ask` sets the scene for the
  // phrases that are later asked from memory.
  items: { icon: string; say: Line; ask?: Line }[];
};

export const lessons: Lesson[] = [
  {
    id: "hello",
    icon: "👋",
    title: {
      es: "Saludar",
      en: "Saying hello",
      de: "Begrüßen",
      fr: "Saluer",
      it: "Salutare",
      pt: "Cumprimentar",
    },
    items: [
      {
        icon: "👋",
        say: {
          es: "hola",
          en: "hello",
          de: "hallo",
          fr: "salut",
          it: "ciao",
          pt: "olá",
        },
      },
      {
        icon: "☀️",
        say: {
          es: "buenos días",
          en: "good morning",
          de: "guten Morgen",
          fr: "bonjour",
          it: "buongiorno",
          pt: "bom dia",
        },
      },
      {
        icon: "🙏",
        say: {
          es: "gracias",
          en: "thank you",
          de: "danke",
          fr: "merci",
          it: "grazie",
          pt: "obrigado",
        },
      },
      {
        icon: "🙂",
        say: {
          es: "Hola, ¿cómo estás?",
          en: "Hello, how are you?",
          de: "Hallo, wie geht es dir?",
          fr: "Salut, comment ça va ?",
          it: "Ciao, come stai?",
          pt: "Olá, tudo bem?",
        },
        ask: {
          es: "Te encuentras a alguien. Saluda y pregunta cómo está.",
          en: "You run into someone. Say hello and ask how they are.",
          de: "Du triffst jemanden. Grüß und frag, wie es geht.",
          fr: "Tu croises quelqu'un. Salue et demande comment ça va.",
          it: "Incontri qualcuno. Saluta e chiedi come sta.",
          pt: "Você encontra alguém. Cumprimente e pergunte como está.",
        },
      },
      {
        icon: "👍",
        say: {
          es: "Bien, gracias.",
          en: "Good, thank you.",
          de: "Gut, danke.",
          fr: "Bien, merci.",
          it: "Bene, grazie.",
          pt: "Bem, obrigado.",
        },
        ask: {
          es: "Te preguntan cómo estás. Contesta que bien y da las gracias.",
          en: "They ask how you are. Say you are well and thank them.",
          de: "Man fragt, wie es dir geht. Sag, dass es gut geht, und bedank dich.",
          fr: "On te demande comment ça va. Réponds que ça va bien et remercie.",
          it: "Ti chiedono come stai. Rispondi che stai bene e ringrazia.",
          pt: "Perguntam como você está. Responda que está bem e agradeça.",
        },
      },
      {
        icon: "🤝",
        say: {
          es: "Mucho gusto.",
          en: "Nice to meet you.",
          de: "Freut mich.",
          fr: "Enchanté.",
          it: "Piacere.",
          pt: "Muito prazer.",
        },
        ask: {
          es: "Te presentan a alguien. Dile que es un gusto conocerlo.",
          en: "You are introduced to someone. Say you are pleased to meet them.",
          de: "Dir wird jemand vorgestellt. Sag, dass es dich freut.",
          fr: "On te présente quelqu'un. Dis que tu es ravi de le rencontrer.",
          it: "Ti presentano qualcuno. Di' che è un piacere conoscerlo.",
          pt: "Apresentam alguém a você. Diga que é um prazer conhecer a pessoa.",
        },
      },
    ],
  },
  {
    id: "coffee",
    icon: "☕",
    title: {
      es: "Pedir un café",
      en: "Ordering a coffee",
      de: "Einen Kaffee bestellen",
      fr: "Commander un café",
      it: "Ordinare un caffè",
      pt: "Pedir um café",
    },
    items: [
      {
        icon: "☕",
        say: {
          es: "café",
          en: "coffee",
          de: "Kaffee",
          fr: "café",
          it: "caffè",
          pt: "café",
        },
      },
      {
        icon: "🥛",
        say: {
          es: "leche",
          en: "milk",
          de: "Milch",
          fr: "lait",
          it: "latte",
          pt: "leite",
        },
      },
      {
        icon: "🧾",
        say: {
          es: "la cuenta",
          en: "the check",
          de: "die Rechnung",
          fr: "l'addition",
          it: "il conto",
          pt: "a conta",
        },
      },
      {
        icon: "☕",
        say: {
          es: "Un café, por favor.",
          en: "A coffee, please.",
          de: "Einen Kaffee, bitte.",
          fr: "Un café, s'il vous plaît.",
          it: "Un caffè, per favore.",
          pt: "Um café, por favor.",
        },
        ask: {
          es: "Llegas a la cafetería. Pide un café.",
          en: "You walk into a café. Order a coffee.",
          de: "Du kommst ins Café. Bestell einen Kaffee.",
          fr: "Tu arrives au café. Commande un café.",
          it: "Arrivi al bar. Ordina un caffè.",
          pt: "Você chega à cafeteria. Peça um café.",
        },
      },
      {
        icon: "🥛",
        say: {
          es: "Un café con leche, por favor.",
          en: "A coffee with milk, please.",
          de: "Einen Kaffee mit Milch, bitte.",
          fr: "Un café au lait, s'il vous plaît.",
          it: "Un caffè con latte, per favore.",
          pt: "Um café com leite, por favor.",
        },
        ask: {
          es: "Ahora lo quieres con leche. Pídelo.",
          en: "Now you want it with milk. Order it.",
          de: "Jetzt möchtest du ihn mit Milch. Bestell ihn.",
          fr: "Maintenant tu le veux avec du lait. Commande-le.",
          it: "Ora lo vuoi con il latte. Ordinalo.",
          pt: "Agora você quer com leite. Peça.",
        },
      },
      {
        icon: "🧾",
        say: {
          es: "La cuenta, por favor.",
          en: "The check, please.",
          de: "Die Rechnung, bitte.",
          fr: "L'addition, s'il vous plaît.",
          it: "Il conto, per favore.",
          pt: "A conta, por favor.",
        },
        ask: {
          es: "Ya terminaste. Pide la cuenta.",
          en: "You're done. Ask for the check.",
          de: "Du bist fertig. Bitte um die Rechnung.",
          fr: "Tu as fini. Demande l'addition.",
          it: "Hai finito. Chiedi il conto.",
          pt: "Você terminou. Peça a conta.",
        },
      },
    ],
  },
  {
    id: "restaurant",
    icon: "🍽️",
    title: {
      es: "En el restaurante",
      en: "At the restaurant",
      de: "Im Restaurant",
      fr: "Au restaurant",
      it: "Al ristorante",
      pt: "No restaurante",
    },
    items: [
      {
        icon: "💧",
        say: {
          es: "agua",
          en: "water",
          de: "Wasser",
          fr: "l'eau",
          it: "acqua",
          pt: "água",
        },
      },
      {
        icon: "🍽️",
        say: {
          es: "la mesa",
          en: "the table",
          de: "der Tisch",
          fr: "la table",
          it: "il tavolo",
          pt: "a mesa",
        },
      },
      {
        icon: "📖",
        say: {
          es: "el menú",
          en: "the menu",
          de: "die Speisekarte",
          fr: "la carte",
          it: "il menù",
          pt: "o cardápio",
        },
      },
      {
        icon: "🍽️",
        say: {
          es: "Una mesa para dos, por favor.",
          en: "A table for two, please.",
          de: "Einen Tisch für zwei, bitte.",
          fr: "Une table pour deux, s'il vous plaît.",
          it: "Un tavolo per due, per favore.",
          pt: "Uma mesa para dois, por favor.",
        },
        ask: {
          es: "Llegas al restaurante con alguien. Pide una mesa.",
          en: "You arrive at the restaurant with someone. Ask for a table.",
          de: "Du kommst zu zweit ins Restaurant. Bitte um einen Tisch.",
          fr: "Tu arrives au restaurant avec quelqu'un. Demande une table.",
          it: "Arrivi al ristorante con qualcuno. Chiedi un tavolo.",
          pt: "Você chega ao restaurante com alguém. Peça uma mesa.",
        },
      },
      {
        icon: "📖",
        say: {
          es: "El menú, por favor.",
          en: "The menu, please.",
          de: "Die Speisekarte, bitte.",
          fr: "La carte, s'il vous plaît.",
          it: "Il menù, per favore.",
          pt: "O cardápio, por favor.",
        },
        ask: {
          es: "Ya se sentaron. Pide el menú.",
          en: "You are seated. Ask for the menu.",
          de: "Ihr sitzt schon. Bitte um die Speisekarte.",
          fr: "Vous êtes assis. Demande la carte.",
          it: "Siete seduti. Chiedi il menù.",
          pt: "Vocês já se sentaram. Peça o cardápio.",
        },
      },
      {
        icon: "💧",
        say: {
          es: "Un vaso de agua, por favor.",
          en: "A glass of water, please.",
          de: "Ein Glas Wasser, bitte.",
          fr: "Un verre d'eau, s'il vous plaît.",
          it: "Un bicchiere d'acqua, per favore.",
          pt: "Um copo de água, por favor.",
        },
        ask: {
          es: "Tienes sed. Pide un vaso de agua.",
          en: "You are thirsty. Ask for a glass of water.",
          de: "Du hast Durst. Bitte um ein Glas Wasser.",
          fr: "Tu as soif. Demande un verre d'eau.",
          it: "Hai sete. Chiedi un bicchiere d'acqua.",
          pt: "Você está com sede. Peça um copo de água.",
        },
      },
    ],
  },
  {
    id: "help",
    icon: "🙋",
    title: {
      es: "Pedir ayuda",
      en: "Asking for help",
      de: "Um Hilfe bitten",
      fr: "Demander de l'aide",
      it: "Chiedere aiuto",
      pt: "Pedir ajuda",
    },
    items: [
      {
        icon: "🙋",
        say: {
          es: "perdón",
          en: "excuse me",
          de: "Entschuldigung",
          fr: "pardon",
          it: "scusi",
          pt: "com licença",
        },
      },
      {
        icon: "🐢",
        say: {
          es: "despacio",
          en: "slowly",
          de: "langsam",
          fr: "lentement",
          it: "lentamente",
          pt: "devagar",
        },
      },
      {
        icon: "🔁",
        say: {
          es: "otra vez",
          en: "again",
          de: "noch einmal",
          fr: "encore une fois",
          it: "ancora una volta",
          pt: "de novo",
        },
      },
      {
        icon: "🤷",
        say: {
          es: "Perdón, no entiendo.",
          en: "Excuse me, I don't understand.",
          de: "Entschuldigung, ich verstehe nicht.",
          fr: "Pardon, je ne comprends pas.",
          it: "Scusi, non capisco.",
          pt: "Com licença, não entendo.",
        },
        ask: {
          es: "Te hablan y no entiendes. Discúlpate y dilo.",
          en: "Someone speaks to you and you don't understand. Excuse yourself and say so.",
          de: "Jemand spricht mit dir und du verstehst nichts. Entschuldige dich und sag es.",
          fr: "On te parle et tu ne comprends pas. Excuse-toi et dis-le.",
          it: "Ti parlano e non capisci. Scusati e dillo.",
          pt: "Falam com você e você não entende. Peça licença e diga isso.",
        },
      },
      {
        icon: "🐢",
        say: {
          es: "Más despacio, por favor.",
          en: "More slowly, please.",
          de: "Langsamer, bitte.",
          fr: "Plus lentement, s'il vous plaît.",
          it: "Più lentamente, per favore.",
          pt: "Mais devagar, por favor.",
        },
        ask: {
          es: "Va demasiado rápido. Pide que hable más despacio.",
          en: "They are going too fast. Ask them to speak more slowly.",
          de: "Es geht zu schnell. Bitte darum, langsamer zu sprechen.",
          fr: "Ça va trop vite. Demande de parler plus lentement.",
          it: "Va troppo veloce. Chiedi di parlare più lentamente.",
          pt: "Está rápido demais. Peça para falar mais devagar.",
        },
      },
      {
        icon: "🔁",
        say: {
          es: "Otra vez, por favor.",
          en: "Again, please.",
          de: "Noch einmal, bitte.",
          fr: "Encore une fois, s'il vous plaît.",
          it: "Ancora una volta, per favore.",
          pt: "De novo, por favor.",
        },
        ask: {
          es: "Quieres oírlo de nuevo. Pide que lo repita.",
          en: "You want to hear it once more. Ask them to say it again.",
          de: "Du möchtest es noch einmal hören. Bitte darum.",
          fr: "Tu veux l'entendre de nouveau. Demande de répéter.",
          it: "Vuoi sentirlo di nuovo. Chiedi di ripetere.",
          pt: "Você quer ouvir de novo. Peça para repetir.",
        },
      },
    ],
  },
];

export const lessonTitle = (id: string, ui: string) =>
  lessons.find((l) => l.id === id)?.title[base(ui)] || "";

// A class for one learner: what to say in the language they practise, what
// it means in their own, and the scene for the phrases asked from memory.
export function lessonFor(id: string, native: Locale, target: Locale) {
  const lesson = lessons.find((l) => l.id === id),
    mine = base(native),
    theirs = base(target);
  if (!lesson || mine === theirs) return null;
  return {
    id,
    title: lesson.title[mine],
    items: lesson.items.map((item) => ({
      text: item.say[theirs],
      prompt: item.say[mine],
      ask: item.ask?.[mine],
      icon: item.icon,
    })),
  };
}
