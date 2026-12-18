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
  {
    id: "shop",
    icon: "🛍️",
    title: {
      es: "Comprar",
      en: "Shopping",
      de: "Einkaufen",
      fr: "Faire des achats",
      it: "Fare acquisti",
      pt: "Fazer compras",
    },
    items: [
      {
        icon: "🏷️",
        say: {
          es: "precio",
          en: "price",
          de: "Preis",
          fr: "prix",
          it: "prezzo",
          pt: "preço",
        },
      },
      {
        icon: "💶",
        say: {
          es: "caro",
          en: "expensive",
          de: "teuer",
          fr: "cher",
          it: "caro",
          pt: "caro",
        },
      },
      {
        icon: "💳",
        say: {
          es: "tarjeta",
          en: "card",
          de: "Karte",
          fr: "carte",
          it: "carta",
          pt: "cartão",
        },
      },
      {
        icon: "👉",
        say: {
          es: "¿Cuánto cuesta esto?",
          en: "How much is this?",
          de: "Wie viel kostet das?",
          fr: "Combien ça coûte ?",
          it: "Quanto costa questo?",
          pt: "Quanto custa isto?",
        },
        ask: {
          es: "Ves algo que te gusta. Pregunta el precio.",
          en: "You see something you like. Ask the price.",
          de: "Dir gefällt etwas. Frag nach dem Preis.",
          fr: "Quelque chose te plaît. Demande le prix.",
          it: "Vedi qualcosa che ti piace. Chiedi il prezzo.",
          pt: "Você vê algo de que gosta. Pergunte o preço.",
        },
      },
      {
        icon: "😮",
        say: {
          es: "Es muy caro.",
          en: "It's very expensive.",
          de: "Das ist sehr teuer.",
          fr: "C'est très cher.",
          it: "È molto caro.",
          pt: "É muito caro.",
        },
        ask: {
          es: "El precio es alto. Dilo.",
          en: "The price is high. Say so.",
          de: "Der Preis ist hoch. Sag das.",
          fr: "Le prix est élevé. Dis-le.",
          it: "Il prezzo è alto. Dillo.",
          pt: "O preço é alto. Diga isso.",
        },
      },
      {
        icon: "💳",
        say: {
          es: "¿Puedo pagar con tarjeta?",
          en: "Can I pay by card?",
          de: "Kann ich mit Karte zahlen?",
          fr: "Je peux payer par carte ?",
          it: "Posso pagare con la carta?",
          pt: "Posso pagar com cartão?",
        },
        ask: {
          es: "Vas a pagar y no traes efectivo. Pregunta si aceptan tarjeta.",
          en: "You are about to pay and have no cash. Ask if they take cards.",
          de: "Du willst zahlen und hast kein Bargeld. Frag, ob Karte geht.",
          fr: "Tu vas payer et tu n'as pas d'espèces. Demande si la carte est acceptée.",
          it: "Stai per pagare e non hai contanti. Chiedi se accettano la carta.",
          pt: "Você vai pagar e está sem dinheiro. Pergunte se aceitam cartão.",
        },
      },
    ],
  },
  {
    id: "way",
    icon: "🧭",
    title: {
      es: "Preguntar el camino",
      en: "Asking the way",
      de: "Nach dem Weg fragen",
      fr: "Demander son chemin",
      it: "Chiedere la strada",
      pt: "Perguntar o caminho",
    },
    items: [
      {
        icon: "🚉",
        say: {
          es: "estación",
          en: "station",
          de: "Bahnhof",
          fr: "gare",
          it: "stazione",
          pt: "estação",
        },
      },
      {
        icon: "⬅️",
        say: {
          es: "a la izquierda",
          en: "on the left",
          de: "links",
          fr: "à gauche",
          it: "a sinistra",
          pt: "à esquerda",
        },
      },
      {
        icon: "➡️",
        say: {
          es: "a la derecha",
          en: "on the right",
          de: "rechts",
          fr: "à droite",
          it: "a destra",
          pt: "à direita",
        },
      },
      {
        icon: "📍",
        say: {
          es: "¿Dónde está la estación?",
          en: "Where is the station?",
          de: "Wo ist der Bahnhof?",
          fr: "Où est la gare ?",
          it: "Dov'è la stazione?",
          pt: "Onde fica a estação?",
        },
        ask: {
          es: "Buscas la estación de tren. Pregunta dónde está.",
          en: "You are looking for the train station. Ask where it is.",
          de: "Du suchst den Bahnhof. Frag, wo er ist.",
          fr: "Tu cherches la gare. Demande où elle est.",
          it: "Cerchi la stazione. Chiedi dov'è.",
          pt: "Você procura a estação de trem. Pergunte onde fica.",
        },
      },
      {
        icon: "🚶",
        say: {
          es: "¿Está lejos de aquí?",
          en: "Is it far from here?",
          de: "Ist es weit von hier?",
          fr: "C'est loin d'ici ?",
          it: "È lontano da qui?",
          pt: "Fica longe daqui?",
        },
        ask: {
          es: "No sabes si puedes ir caminando. Pregunta si está lejos.",
          en: "You don't know if you can walk there. Ask if it is far.",
          de: "Du weißt nicht, ob du laufen kannst. Frag, ob es weit ist.",
          fr: "Tu ne sais pas si tu peux y aller à pied. Demande si c'est loin.",
          it: "Non sai se puoi andarci a piedi. Chiedi se è lontano.",
          pt: "Você não sabe se dá para ir a pé. Pergunte se fica longe.",
        },
      },
      {
        icon: "🗺️",
        say: {
          es: "Busco esta dirección.",
          en: "I'm looking for this address.",
          de: "Ich suche diese Adresse.",
          fr: "Je cherche cette adresse.",
          it: "Cerco questo indirizzo.",
          pt: "Procuro este endereço.",
        },
        ask: {
          es: "Tienes una dirección anotada. Di que la estás buscando.",
          en: "You have an address written down. Say you are looking for it.",
          de: "Du hast eine Adresse notiert. Sag, dass du sie suchst.",
          fr: "Tu as une adresse notée. Dis que tu la cherches.",
          it: "Hai un indirizzo scritto. Di' che lo stai cercando.",
          pt: "Você tem um endereço anotado. Diga que está procurando por ele.",
        },
      },
    ],
  },
  {
    id: "hotel",
    icon: "🏨",
    title: {
      es: "En el hotel",
      en: "At the hotel",
      de: "Im Hotel",
      fr: "À l'hôtel",
      it: "In albergo",
      pt: "No hotel",
    },
    items: [
      {
        icon: "🛏️",
        say: {
          es: "habitación",
          en: "room",
          de: "Zimmer",
          fr: "chambre",
          it: "camera",
          pt: "quarto",
        },
      },
      {
        icon: "🔑",
        say: {
          es: "llave",
          en: "key",
          de: "Schlüssel",
          fr: "clé",
          it: "chiave",
          pt: "chave",
        },
      },
      {
        icon: "🌙",
        say: {
          es: "noche",
          en: "night",
          de: "Nacht",
          fr: "nuit",
          it: "notte",
          pt: "noite",
        },
      },
      {
        icon: "📋",
        say: {
          es: "Tengo una reserva.",
          en: "I have a reservation.",
          de: "Ich habe eine Reservierung.",
          fr: "J'ai une réservation.",
          it: "Ho una prenotazione.",
          pt: "Tenho uma reserva.",
        },
        ask: {
          es: "Llegas al hotel. Di que ya reservaste.",
          en: "You arrive at the hotel. Say you have booked.",
          de: "Du kommst im Hotel an. Sag, dass du reserviert hast.",
          fr: "Tu arrives à l'hôtel. Dis que tu as réservé.",
          it: "Arrivi in albergo. Di' che hai prenotato.",
          pt: "Você chega ao hotel. Diga que já reservou.",
        },
      },
      {
        icon: "🛏️",
        say: {
          es: "Una habitación para dos noches.",
          en: "A room for two nights.",
          de: "Ein Zimmer für zwei Nächte.",
          fr: "Une chambre pour deux nuits.",
          it: "Una camera per due notti.",
          pt: "Um quarto para duas noites.",
        },
        ask: {
          es: "Te quedas dos noches y no reservaste. Pide una habitación.",
          en: "You are staying two nights and did not book. Ask for a room.",
          de: "Du bleibst zwei Nächte und hast nicht reserviert. Bitte um ein Zimmer.",
          fr: "Tu restes deux nuits sans réservation. Demande une chambre.",
          it: "Resti due notti e non hai prenotato. Chiedi una camera.",
          pt: "Você fica duas noites e não reservou. Peça um quarto.",
        },
      },
      {
        icon: "🔑",
        say: {
          es: "¿Me da la llave, por favor?",
          en: "Can I have the key, please?",
          de: "Kann ich den Schlüssel haben, bitte?",
          fr: "Je peux avoir la clé, s'il vous plaît ?",
          it: "Posso avere la chiave, per favore?",
          pt: "Pode me dar a chave, por favor?",
        },
        ask: {
          es: "Ya te registraste. Pide la llave.",
          en: "You have checked in. Ask for the key.",
          de: "Du hast eingecheckt. Bitte um den Schlüssel.",
          fr: "L'enregistrement est fait. Demande la clé.",
          it: "Hai fatto il check-in. Chiedi la chiave.",
          pt: "Você já fez o check-in. Peça a chave.",
        },
      },
    ],
  },
  {
    id: "meet",
    icon: "🤝",
    title: {
      es: "Conocer a alguien",
      en: "Meeting someone",
      de: "Jemanden kennenlernen",
      fr: "Faire connaissance",
      it: "Conoscere qualcuno",
      pt: "Conhecer alguém",
    },
    items: [
      {
        icon: "🪪",
        say: {
          es: "nombre",
          en: "name",
          de: "Name",
          fr: "prénom",
          it: "nome",
          pt: "nome",
        },
      },
      {
        icon: "🌍",
        say: {
          es: "país",
          en: "country",
          de: "Land",
          fr: "pays",
          it: "paese",
          pt: "país",
        },
      },
      {
        icon: "🤏",
        say: {
          es: "un poco",
          en: "a little",
          de: "ein bisschen",
          fr: "un peu",
          it: "un po'",
          pt: "um pouco",
        },
      },
      {
        icon: "🙋",
        say: {
          es: "¿Cómo te llamas?",
          en: "What's your name?",
          de: "Wie heißt du?",
          fr: "Comment tu t'appelles ?",
          it: "Come ti chiami?",
          pt: "Como você se chama?",
        },
        ask: {
          es: "Conoces a alguien nuevo. Pregunta su nombre.",
          en: "You meet someone new. Ask their name.",
          de: "Du lernst jemanden kennen. Frag nach dem Namen.",
          fr: "Tu rencontres quelqu'un. Demande son prénom.",
          it: "Conosci una persona nuova. Chiedi il suo nome.",
          pt: "Você conhece alguém novo. Pergunte o nome.",
        },
      },
      {
        icon: "🌍",
        say: {
          es: "¿De dónde eres?",
          en: "Where are you from?",
          de: "Woher kommst du?",
          fr: "Tu viens d'où ?",
          it: "Di dove sei?",
          pt: "De onde você é?",
        },
        ask: {
          es: "Quieres saber de qué país es. Pregúntalo.",
          en: "You want to know which country they are from. Ask.",
          de: "Du willst wissen, aus welchem Land die Person kommt. Frag.",
          fr: "Tu veux savoir de quel pays vient la personne. Demande.",
          it: "Vuoi sapere da quale paese viene. Chiedilo.",
          pt: "Você quer saber de que país a pessoa é. Pergunte.",
        },
      },
      {
        icon: "💬",
        say: {
          es: "Hablo solo un poco.",
          en: "I only speak a little.",
          de: "Ich spreche nur ein bisschen.",
          fr: "Je parle seulement un peu.",
          it: "Parlo solo un po'.",
          pt: "Eu falo só um pouco.",
        },
        ask: {
          es: "Te preguntan si hablas el idioma. Contesta que solo un poco.",
          en: "They ask if you speak the language. Answer that only a little.",
          de: "Man fragt, ob du die Sprache sprichst. Antworte: nur ein bisschen.",
          fr: "On te demande si tu parles la langue. Réponds : seulement un peu.",
          it: "Ti chiedono se parli la lingua. Rispondi che solo un po'.",
          pt: "Perguntam se você fala a língua. Responda que só um pouco.",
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
