// The source image is always available uncut in the project's lightbox.
// Focus coordinates are percentages of the original print, before scaling.
type Copy = [string, string];
export type Take = string | [string, number, number, number];
type Story = {
  paper: string;
  ink: string;
  line: [Copy, Copy];
  poster: Take;
  detail: [Take, Take];
  finish: Take[];
  chapters: [Copy, Copy, Copy, Copy];
};
export const stories: Record<string, Story> = {
  amazu: {
    paper: "#361326",
    ink: "#fbe7ce",
    line: [
      ["The berry", "La baya"],
      ["in ink.", "en tinta."],
    ],
    poster: "amazu-berry",
    detail: ["amazu-paper", "amazu-seal"],
    finish: ["amazu-tag", "amazu-cup", "amazu-bag"],
    chapters: [
      ["Light & dark", "Luz y sombra"],
      ["The source", "El origen"],
      ["Paper & relief", "Papel y relieve"],
      ["The collection", "La colección"],
    ],
  },
  frutiva: {
    paper: "#ff125e",
    ink: "#fff3e7",
    line: [
      ["Three", "Tres"],
      ["berries.", "bayas."],
    ],
    poster: "frutiva-hand",
    detail: ["frutiva-shop", "frutiva-bag"],
    finish: ["frutiva-bowl", "frutiva-drink", "frutiva-sign"],
    chapters: [
      ["The wordmark", "El logotipo"],
      ["The dot on the i", "El punto de la i"],
      ["Street presence", "En la calle"],
      ["At the counter", "En el mostrador"],
    ],
  },
  epicurean: {
    paper: "#f6b4b1",
    ink: "#671e24",
    line: [
      ["A sea", "Un mar"],
      ["of salt.", "de sal."],
    ],
    poster: "epicurean-dark",
    detail: ["epicurean-salt", "epicurean-tote"],
    finish: ["epicurean-line"],
    chapters: [
      ["Pink salt", "Sal rosada"],
      ["The landscape", "El paisaje"],
      ["Jar to canvas", "Del frasco a la tela"],
      ["Spice collection", "Línea de especias"],
    ],
  },
  apego: {
    paper: "#ffddc2",
    ink: "#522819",
    line: [
      ["One brew.", "Un café."],
      ["All day.", "Todo el día."],
    ],
    poster: ["apego", 72, 19, 2.42],
    detail: [
      ["apego", 19, 69, 2.46],
      ["apego", 78, 70, 2.44],
    ],
    finish: [["apego", 49, 54, 1.34]],
    chapters: [
      ["Cold brew", "Cold brew"],
      ["After the gym", "Después de entrenar"],
      ["Screen time", "Entre pantallas"],
      ["On the go", "Para llevar"],
    ],
  },
  hera: {
    paper: "#064643",
    ink: "#ffbe78",
    line: [
      ["A face in", "Un rostro"],
      ["fine lines.", "en líneas."],
    ],
    poster: "hera-logo",
    detail: ["hera-cards", ["hera", 26, 30, 1.87]],
    finish: ["hera"],
    chapters: [
      ["Stationery", "Papelería"],
      ["The emblem", "El símbolo"],
      ["Gold on green", "Oro sobre verde"],
      ["Identity system", "Identidad visual"],
    ],
  },
  tomate: {
    paper: "#eeec50",
    ink: "#004931",
    line: [
      ["What’s in", "¿Qué hay"],
      ["your cup?", "en tu taza?"],
    ],
    poster: "tomate-coffee",
    detail: ["tomate-bread", "tomate-story"],
    finish: [
      ["tomate", 24, 57, 1.7],
      ["tomate", 50, 50, 1.1],
      ["tomate", 75, 56, 1.7],
    ],
    chapters: [
      ["The feed", "El feed"],
      ["Coffee break", "Pausa de café"],
      ["Type meets food", "Letras y sabores"],
      ["The series", "La serie"],
    ],
  },
  aperta: {
    paper: "#005589",
    ink: "#fff9ea",
    line: [
      ["A cross", "Una cruz"],
      ["in motion.", "en acción."],
    ],
    poster: ["aperta", 17.5, 19, 2.45],
    detail: [
      ["aperta", 42, 78, 2.22],
      ["aperta", 75, 76, 2.1],
    ],
    finish: ["aperta"],
    chapters: [
      ["First impressions", "Papelería"],
      ["The fold", "El pliegue"],
      ["Portraits", "Retratos"],
      ["Brand in use", "La marca en uso"],
    ],
  },
  colossus: {
    paper: "#006c83",
    ink: "#fffcf0",
    line: [
      ["Six flavors.", "Seis sabores."],
      ["One line.", "Una línea."],
    ],
    poster: "colossus-drink",
    detail: ["colossus-sport", "colossus"],
    finish: ["colossus-line"],
    chapters: [
      ["The lineup", "La línea"],
      ["A splash of color", "Un toque de color"],
      ["On the can", "En la lata"],
      ["The campaign", "La campaña"],
    ],
  },
  vitalia: {
    paper: "#772387",
    ink: "#fff9f3",
    line: [
      ["Too many", "Tantas"],
      ["screens.", "pantallas."],
    ],
    poster: ["vitalia", 41, 53, 1.66],
    detail: [
      ["vitalia", 65, 67, 3.02],
      ["vitalia", 89, 56, 2.32],
    ],
    finish: [
      ["vitalia", 17, 55, 1.5],
      ["vitalia", 41, 50, 1.16],
      ["vitalia", 83, 42, 1.53],
    ],
    chapters: [
      ["Social campaign", "Campaña digital"],
      ["Digital overload", "Sobrecarga digital"],
      ["Image & illustration", "Foto e ilustración"],
      ["In the feed", "En el feed"],
    ],
  },
  apex: {
    paper: "#051b38",
    ink: "#1adcf2",
    line: [
      ["A single", "Un solo"],
      ["stroke.", "trazo."],
    ],
    poster: ["apex", 11.7, 84, 2.95],
    detail: [
      ["apex-desk", 38, 36, 1.56],
      ["apex", 77, 74, 2.08],
    ],
    finish: ["apex"],
    chapters: [
      ["The identity", "La identidad"],
      ["The letter A", "La letra A"],
      ["From A to arc", "De la A al arco"],
      ["Visual system", "Sistema visual"],
    ],
  },
};
