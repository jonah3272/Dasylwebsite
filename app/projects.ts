export type Language = "en" | "es";
export type Copy = [string, string];
export const categories: Copy[] = [
  ["Branding", "Branding"],
  ["Packaging", "Packaging"],
  ["Social media", "Redes sociales"],
];
export type Project = {
  slug: string;
  name: string;
  year?: string;
  categories: number[];
  cover?: string;
  alt: Copy;
  industry: Copy;
  concept: Copy;
  approach: Copy;
  palette: string[];
  images: [string, string, string][];
};
export const projects: Project[] = [
  {
    slug: "amazu",
    name: "Amazu",
    categories: [0, 1],
    year: "2026",
    industry: ["Food & beverage", "Alimentos y bebidas"],
    alt: [
      "Amazu’s plum wordmark on embossed paper with açaí berries",
      "Logotipo de Amazu en papel con relieve y frutos de açaí",
    ],
    concept: [
      "How do you introduce Bolivian açaí to an international audience? I started with the fruit itself. The deep plum of the skin became the ink, and the leaves became a pattern you can feel on the paper.",
      "¿Cómo presentar el açaí boliviano a un público internacional? Empecé por la fruta. El tono ciruela de la cáscara se convirtió en tinta y las hojas, en una trama que se siente en el papel.",
    ],
    approach: [
      "A small sprig of berries sits above the name. It can stand alone on a tag or become the center of a seal. The soft curves of Recoleta pair with Inter for smaller product details.",
      "Una ramita de açaí aparece sobre el nombre. Puede ir sola en una etiqueta o al centro de un sello. Las curvas suaves de Recoleta se combinan con Inter para los detalles del producto.",
    ],
    palette: ["#361326", "#F8EAD5", "#063E32", "#BD894C", "#975468", "#736F40"],
    images: [
      [
        "amazu-cup",
        "Plum açaí cup with gold botanical illustrations",
        "Vaso color ciruela con ilustraciones botánicas doradas",
      ],
      [
        "amazu-box",
        "Printed kraft packaging with a botanical pattern",
        "Caja de papel kraft con trama botánica",
      ],
      [
        "amazu-tag",
        "Embossed tag with the berry emblem",
        "Etiqueta en relieve con el símbolo del açaí",
      ],
      [
        "amazu-plum",
        "The cream wordmark against deep plum",
        "Logotipo en marfil sobre ciruela profundo",
      ],
      [
        "amazu-bag",
        "Olive shopping bag with gold emblem",
        "Bolsa verde oliva con emblema dorado",
      ],
      [
        "amazu-paper",
        "Embossed leaves surrounding the Amazu wordmark",
        "Hojas en relieve alrededor del logotipo de Amazu",
      ],
      [
        "amazu-seal",
        "Amazonian Superfood seal in gold",
        "Sello dorado de Amazonian Superfood",
      ],
    ],
  },
  {
    slug: "frutiva",
    name: "Frutiva Açaí",
    categories: [0, 1, 2],
    year: "2026",
    industry: ["Food & beverage", "Alimentos y bebidas"],
    alt: [
      "Frutiva Açaí wordmark framed with tropical leaves on a violet background",
      "Logotipo de Frutiva Açaí enmarcado por hojas tropicales sobre un fondo morado",
    ],
    concept: [
      "Frutiva shares an ingredient with Amazu, but here the brief was everyday açaí for the Bolivian market. I wanted the name to be easy to spot from across the street and just as recognizable on a cup in someone’s hand.",
      "Frutiva comparte el açaí con Amazu. Para esta marca, el reto era acercarlo al consumo diario en Bolivia. Quería que el nombre se reconociera desde la otra vereda y también en un vaso para llevar.",
    ],
    approach: [
      "Three berries take the place of the dot over the i. I repeated that detail on bags and signs, then used pink, lime and citrus accents to give each application a different rhythm.",
      "Tres bayas ocupan el lugar del punto de la i. Repetí ese detalle en bolsas y letreros, y usé acentos en rosa, lima y naranja para darle un ritmo propio a cada aplicación.",
    ],
    palette: ["#320058", "#D40042", "#FF045F", "#9FBF00", "#FF8800", "#FEDCC1"],
    images: [
      [
        "frutiva-shop",
        "Frutiva storefront and hanging sign",
        "Fachada y letrero de Frutiva",
      ],
      [
        "frutiva-bowl",
        "Açaí bowl with the stacked logo",
        "Bowl de açaí con el logotipo en dos líneas",
      ],
      [
        "frutiva-drink",
        "Takeaway cup with the berry motif",
        "Vaso para llevar con el símbolo de las bayas",
      ],
      [
        "frutiva-social",
        "Social media stories with two color variations",
        "Historias para redes en dos variantes cromáticas",
      ],
      [
        "frutiva-bag",
        "Kraft bag with fruit illustrations",
        "Bolsa kraft con ilustraciones de frutas",
      ],
      [
        "frutiva-sign",
        "Sidewalk menu with product photographs",
        "Menú de calle con fotografías de producto",
      ],
    ],
  },
  {
    slug: "epicurean",
    name: "Epicurean Andes",
    categories: [1],
    industry: ["Pantry goods", "Alimentos"],
    alt: [
      "A pink salt label wrapping around its transparent container",
      "Etiqueta de sal rosada alrededor del envase transparente",
    ],
    concept: [
      "The salt is already a beautiful pink. I left the top and bottom of the jar clear so the product sets the background color for its own label.",
      "La sal ya tiene un rosado precioso. Dejé libres la parte superior y la base del frasco para que el producto le diera su color de fondo a la etiqueta.",
    ],
    approach: [
      "The landscape wraps around the container. On the front, the mountains dip to make space for the variety name. That same horizon carries through to a shopping bag and the wider spice range.",
      "El paisaje rodea el envase. En el frente, las montañas bajan para dejar espacio al nombre de cada variedad. Ese mismo horizonte se extiende a una bolsa y al resto de la línea de especias.",
    ],
    palette: ["#F4C9C3", "#A3212C", "#229DA0", "#E1B13B", "#1D1920"],
    images: [
      [
        "epicurean-salt",
        "Three views of the salt grinder",
        "Tres vistas del molinillo de sal",
      ],
      [
        "epicurean-tote",
        "Andean landscape on a canvas tote",
        "Paisaje andino en una bolsa de tela",
      ],
      [
        "epicurean-line",
        "Product range and campaign artwork",
        "Línea de productos y piezas de campaña",
      ],
    ],
  },
  {
    slug: "apego",
    name: "Apego Coffee",
    categories: [2],
    industry: ["Coffee", "Café"],
    alt: [
      "Apego’s bottled coffee in a series of social posts",
      "Serie de publicaciones para el café embotellado de Apego",
    ],
    concept: [
      "Where does a bottle of cold brew fit into a day? This social series follows it from a workout to a desk and a night in.",
      "¿En qué momentos del día entra un café frío? Esta serie para redes lo acompaña del entrenamiento al escritorio y a una noche de películas.",
    ],
    approach: [
      "The same bottle and orange headline tie the scenes together. Promotional posts switch to a quieter background so the offer is easy to read on a phone.",
      "La misma botella y el titular naranja conectan las escenas. En las promociones usé un fondo más limpio para que la oferta se lea de un vistazo en el celular.",
    ],
    palette: ["#B36E54", "#FD8722", "#FFE1C9", "#117C75", "#241A17"],
    images: [],
  },
  {
    slug: "hera",
    name: "Hera Tower",
    categories: [0],
    cover: "hera-desk",
    industry: ["Real estate", "Bienes raíces"],
    alt: [
      "Hera Tower stationery in deep green and gold",
      "Papelería de Hera Tower en verde profundo y dorado",
    ],
    concept: [
      "A fine gold line traces a face. For Hera Tower, I used it as a compact signature that could move between a business card and the cover of a property presentation.",
      "Una línea dorada dibuja un rostro. Para Hera Tower la convertí en una firma que funciona tanto en una tarjeta como en la portada de una presentación inmobiliaria.",
    ],
    approach: [
      "The face also sits inside a circular seal. Dark green, warm gold and a narrow serif give the stationery a consistent silhouette, even at small sizes.",
      "El rostro también se integra en un sello circular. El verde oscuro, el dorado cálido y una tipografía con serifas finas le dan continuidad a la papelería, incluso a escalas pequeñas.",
    ],
    palette: ["#064643", "#F6AC61", "#AFA999", "#241913", "#F4F3EF"],
    images: [
      [
        "hera-logo",
        "Hera Tower line illustration",
        "Ilustración lineal de Hera Tower",
      ],
      [
        "hera-cards",
        "Business card mockups",
        "Propuesta de tarjetas personales",
      ],
      [
        "hera",
        "Brand identity and printed applications",
        "Identidad de marca y aplicaciones impresas",
      ],
    ],
  },
  {
    slug: "tomate",
    name: "Tomate Nota",
    categories: [2],
    industry: ["Food & lifestyle", "Gastronomía y estilo de vida"],
    alt: [
      "Tomate Nota’s editorial posts about cafés, breads and juices",
      "Publicaciones editoriales de Tomate Nota sobre cafés, panes y jugos",
    ],
    concept: [
      "A good question can stop the scroll. For Tomate Nota, I paired everyday questions about food with the ingredients themselves.",
      "Una buena pregunta puede hacerte parar en medio del feed. Para Tomate Nota combiné dudas cotidianas sobre alimentación con imágenes de los propios ingredientes.",
    ],
    approach: [
      "A loaf breaks through the lettering. A glass of juice sits under a headline. I varied the balance of type and photography from post to post, keeping the small map pin as a signature.",
      "Un pan se cruza con las letras. Un vaso de jugo aparece bajo el titular. Fui cambiando el equilibrio entre tipografía y fotografía y mantuve el pequeño marcador de ubicación como firma.",
    ],
    palette: ["#E0ABB9", "#EEE849", "#00533E", "#10C7B2"],
    images: [],
  },
  {
    slug: "aperta",
    name: "Aperta",
    categories: [0],
    cover: "aperta-desk",
    industry: ["Healthcare", "Salud"],
    alt: [
      "Aperta stationery with a multicolored cross",
      "Papelería de Aperta con una cruz multicolor",
    ],
    concept: [
      "For Aperta, I wanted a familiar healthcare symbol with a little movement. Four rounded shapes fold together into an open cross.",
      "Para Aperta quería que un símbolo familiar de la salud tuviera movimiento. Cuatro formas redondeadas se entrelazan en una cruz abierta.",
    ],
    approach: [
      "Each piece of the mark can expand to frame a photograph or run off the edge of a page. This gave the identity room to play across folders, uniforms and campaign graphics.",
      "Cada parte del símbolo se amplía para enmarcar una foto o salir del borde de una página. Así pude jugar con la identidad en carpetas, uniformes y piezas de campaña.",
    ],
    palette: ["#005589", "#029BB0", "#8A0080", "#F55395", "#F9A702", "#009648"],
    images: [
      [
        "aperta",
        "Logo system, print and campaign applications",
        "Sistema de logotipos, impresos y campaña",
      ],
    ],
  },
  {
    slug: "colossus",
    name: "Colossus",
    categories: [1, 2],
    cover: "colossus-pool",
    industry: ["Beverages", "Bebidas"],
    alt: [
      "A row of Colossus cans beside a pool at sunset",
      "Latas de Colossus junto a la piscina al atardecer",
    ],
    concept: [
      "How do you make six flavors easy to tell apart in a crowded cooler? I kept the illustration in the same place on each can and changed the band of color beneath it.",
      "¿Cómo distinguir seis sabores en una heladera llena? Mantuve la ilustración en el mismo lugar de cada lata y cambié la franja de color que aparece debajo.",
    ],
    approach: [
      "The coconut label shows how the design wraps around a slim can. In the campaign, each flavor’s color reappears in the fruit, clothes and props around it.",
      "La etiqueta de coco muestra cómo el diseño envuelve una lata delgada. En la campaña, el color de cada sabor vuelve a aparecer en la fruta, la ropa y los objetos que la acompañan.",
    ],
    palette: ["#0086A2", "#F0BF19", "#C5CC3B", "#CA3741", "#EEF0EB"],
    images: [
      [
        "colossus",
        "Coconut can and flat label designs",
        "Lata de coco y etiquetas desplegadas",
      ],
      [
        "colossus-line",
        "Flavors in the social campaign",
        "Sabores en la campaña para redes",
      ],
    ],
  },
  {
    slug: "vitalia",
    name: "Vitalia+Salud",
    categories: [2],
    industry: ["Healthcare", "Salud"],
    alt: [
      "Vitalia+Salud campaign combining photography and illustration",
      "Campaña de Vitalia+Salud que combina fotografía e ilustración",
    ],
    concept: [
      "The most personal image in this series is a face hidden behind a tangle of phones. It’s a way to show what digital overload feels like before anyone reads the caption.",
      "La imagen más personal de esta serie es un rostro oculto tras una maraña de celulares. Es una manera de mostrar cómo se siente la saturación digital antes de leer el texto.",
    ],
    approach: [
      "For lighter topics, I used small hand-drawn characters. Pink headlines and a turquoise accent keep the illustrations and photographic compositions in the same family.",
      "Para temas más ligeros usé pequeños personajes dibujados a mano. Los titulares rosados y los acentos turquesa conectan las ilustraciones con las composiciones fotográficas.",
    ],
    palette: ["#BC3EA4", "#13BFDF", "#712C85", "#F9F6F3"],
    images: [],
  },
  {
    slug: "apex",
    name: "Apex Finanzas",
    categories: [0],
    cover: "apex-desk",
    industry: ["Financial services", "Servicios financieros"],
    alt: [
      "Apex Finanzas identity on stationery and a mobile screen",
      "Identidad de Apex Finanzas en papelería y una pantalla móvil",
    ],
    concept: [
      "A single stroke cuts through the A in Apex. Isolating that stroke gave me a graphic element that could carry the identity across a page.",
      "Un trazo atraviesa la A de Apex. Al aislarlo encontré un elemento gráfico que podía llevar la identidad a toda la página.",
    ],
    approach: [
      "The cyan curve scales from a phone icon to the edge of a folder. The deep navy background gives the smaller details enough contrast to stay legible.",
      "La curva celeste pasa de un ícono de celular al borde de una carpeta. El fondo azul marino da a los detalles pequeños el contraste que necesitan.",
    ],
    palette: ["#071725", "#002143", "#0041DC", "#0DC4E3"],
    images: [
      [
        "apex",
        "Apex mark, color system and campaign",
        "Símbolo de Apex, paleta y campaña",
      ],
    ],
  },
];
import photos from "./photographs.json";
export const dimensions = (name: string) =>
  photos[name as keyof typeof photos] as [number, number, string];
export const imagePath = (name: string) =>
  "/work/" + name + "." + (dimensions(name)?.[2] || "webp");
export function thumbnail(name: string) {
  const [width, height] = dimensions(name);
  return {
    src: "/cards/thumb-" + name + ".webp",
    width,
    height,
    draggable: false,
  };
}
export function photoProps(name: string, sizes = "100vw") {
  const [width, height] = dimensions(name);
  const src = imagePath(name);
  return {
    src,
    width,
    height,
    draggable: false,
    ...(width >= 1400
      ? {
          srcSet:
            "/work/" + name + "-960.webp 960w, " + src + " " + width + "w",
          sizes,
        }
      : {}),
  };
}

// Extra details are part of the accessible full-screen contact sheet without
// duplicating the same images in the main project layout.
const closeups: Record<string, Project["images"]> = {
  amazu: [
    [
      "amazu-berry",
      "Açaí berries behind the Amazu color palette",
      "Bayas de açaí que inspiran la paleta de Amazu",
    ],
  ],
  frutiva: [
    [
      "frutiva-hand",
      "Frutiva’s clear cup filled with açaí and fresh fruit",
      "Vaso transparente de Frutiva con açaí y fruta fresca",
    ],
  ],
  epicurean: [
    [
      "epicurean-dark",
      "Detail of the illustrated Epicurean Andes packaging",
      "Detalle del envase ilustrado de Epicurean Andes",
    ],
  ],
  tomate: [
    [
      "tomate-coffee",
      "A guide to cafés with plant-based milk in Santa Cruz",
      "Guía de cafeterías con leche vegetal en Santa Cruz",
    ],
    [
      "tomate-bread",
      "Sliced bread woven into the headline of a food post",
      "Rebanadas de pan integradas al titular de una publicación",
    ],
    [
      "tomate-story",
      "A fruit juice story designed for mobile",
      "Historia sobre jugos de fruta para celular",
    ],
  ],
  colossus: [
    [
      "colossus-sport",
      "Colossus can in a sports campaign",
      "Lata de Colossus en la campaña deportiva",
    ],
    [
      "colossus-drink",
      "Drink photography for Colossus",
      "Fotografía de bebida para Colossus",
    ],
  ],
};
export function plates(p: Project): Project["images"] {
  return [
    [p.cover || p.slug, ...p.alt],
    ...p.images,
    ...(closeups[p.slug] || []),
  ];
}
