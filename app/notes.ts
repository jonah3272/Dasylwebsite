import type { Pair } from "./directory";
export type Note = {
  lead: Pair;
  example: string;
  exampleImage: string;
  caption: Pair;
  chapters: [Pair, Pair][];
  tasks: Pair[];
  sample: Pair;
};
export const notes: Note[] = [
  {
    lead: [
      "Start with a choice your customer makes. If you can describe that moment, a designer can test an idea against it. Here’s how I’d turn a first conversation into a one-page brief.",
      "Empieza con una decisión de tu cliente. Si puedes describir ese momento, ya tenemos una manera de evaluar una propuesta de diseño. Así convertiría una primera conversación en un brief de una página.",
    ],
    example: "frutiva",
    exampleImage: "frutiva-shop",
    caption: [
      "The Frutiva name has to read across a street. That gives us a test for the lettering.",
      "El nombre Frutiva tiene que leerse desde la otra vereda. Esa es una prueba concreta para el logotipo.",
    ],
    chapters: [
      [
        [
          "Describe the person at the point of choice",
          "Describe a la persona en el momento de elegir",
        ],
        [
          "“Anyone who likes açaí” leaves the designer guessing. A shopper comparing products in an unfamiliar category needs different clues from a regular choosing a flavor on a menu. Write down where the decision happens, what else is nearby and how much time the person has.",
          "“Cualquier persona a la que le guste el açaí” deja demasiadas dudas. Alguien que compara productos nuevos busca señales distintas a las de un cliente habitual que elige un sabor en el menú. Anota dónde ocurre la decisión, qué otras opciones hay y cuánto tiempo tiene para elegir.",
        ],
      ],
      [
        ["Turn adjectives into tests", "Convierte los adjetivos en pruebas"],
        [
          "If you want the brand to feel confident, describe what that means on the smallest application. Would you give the name half the cup? Could you recognize the symbol on a delivery bag? Bring one reference you like and point to the specific detail you’d borrow.",
          "Si quieres una marca con presencia, explica qué significa eso en la pieza más pequeña. ¿Le darías al nombre la mitad del vaso? ¿Se reconocería el símbolo en una bolsa de entrega? Elige una referencia y señala el detalle que te interesa.",
        ],
      ],
      [
        [
          "Pick the first three applications",
          "Elige las tres primeras aplicaciones",
        ],
        [
          "List the pieces that must be ready for launch, then separate out the ones you can make later. A store sign, a takeaway cup and an Instagram avatar each put a different constraint on a logo. Ask to see the first direction on those three pieces together.",
          "Separa lo que hace falta para abrir de lo que puede esperar. Un letrero, un vaso para llevar y una foto de perfil ponen a prueba aspectos distintos de un logo. Pide ver la primera propuesta en esas tres piezas juntas.",
        ],
      ],
    ],
    sample: [
      "We’re opening an açaí shop. People passing on foot need to read the name from across the street and recognize the same brand on a cup. Start with the sign, cup and profile picture. We can design staff uniforms later.",
      "Vamos a abrir una tienda de açaí. La gente que pasa a pie debe poder leer el nombre desde la otra vereda y reconocer la marca en el vaso. Empecemos con el letrero, el vaso y la foto de perfil. Los uniformes pueden esperar.",
    ],
    tasks: [
      [
        "Describe the buyer and where they choose.",
        "Describe al cliente y dónde elige.",
      ],
      ["Name the alternatives they see.", "Anota qué otras opciones tiene."],
      ["Decide what they should remember.", "Define qué quieres que recuerde."],
      [
        "List three launch applications.",
        "Enumera tres piezas para el lanzamiento.",
      ],
      [
        "Attach references and explain each choice.",
        "Adjunta referencias y explica cada elección.",
      ],
      [
        "Include the launch date, budget and decision maker.",
        "Indica fecha, presupuesto y quién aprueba.",
      ],
    ],
  },
  {
    lead: [
      "A flat label can look perfect on a screen and lose half its headline around the side of a jar. Print one copy at actual size and wrap it around the container before committing to a run.",
      "Una etiqueta puede verse perfecta en pantalla y perder medio titular al curvarse sobre un frasco. Imprime una copia a tamaño real y pruébala en el envase antes de aprobar la tirada.",
    ],
    example: "epicurean",
    exampleImage: "epicurean-salt",
    caption: [
      "On the Epicurean Andes grinder, the landscape wraps around the sides while the product name stays on the front.",
      "En el molinillo de Epicurean Andes el paisaje continúa hacia los lados y el nombre del producto queda al frente.",
    ],
    chapters: [
      [
        ["Use the supplier’s flat template", "Pide el plano al proveedor"],
        [
          "Ask for the current dieline for each size. It shows where the piece will be cut and folded. Mark the overlap, the front and the area lost to a seam. Print without scaling and measure a known edge with a ruler before cutting it out.",
          "Pide el plano de corte actualizado de cada tamaño. Ahí se indican los cortes y dobleces. Marca la unión, el frente y la zona que quedará oculta por el solape. Imprime sin ajustar la escala y mide un borde con una regla antes de recortar.",
        ],
      ],
      [
        [
          "Read the pack from two distances",
          "Lee el envase desde dos distancias",
        ],
        [
          "Step back to the distance of a shopper in the aisle. Can you tell the product and variety apart from its neighbor? Then pick it up. Look for copy crossing a curve, a barcode near a fold or a window that puts pale lettering over a pale product.",
          "Aléjate como si estuvieras en el pasillo de una tienda. ¿Distingues el producto y la variedad del envase de al lado? Ahora tómalo en la mano. Busca textos sobre curvas, códigos cerca de pliegues o letras claras sobre un producto del mismo tono.",
        ],
      ],
      [
        [
          "Make a proof part of the handoff",
          "Incluye una prueba física en la entrega",
        ],
        [
          "Confirm bleed, inks, finish and file format with the printer. Check a proof on the intended stock when possible. Set the variants side by side under the same light and have the person responsible for the copy sign off on each version.",
          "Confirma con la imprenta el sangrado, las tintas, el acabado y el formato de archivo. Si es posible, revisa una prueba en el material elegido. Compara las variedades bajo la misma luz y pide a la persona responsable que apruebe los textos de cada versión.",
        ],
      ],
    ],
    sample: [
      "We’re launching three flavors in one jar size. The printer has supplied a template and a sample. We need one master label and two adaptations. Please keep the top and bottom clear so the product color is visible.",
      "Lanzamos tres sabores en un solo tamaño de frasco. La imprenta ya nos dio un plano y una muestra. Necesitamos una etiqueta principal y dos adaptaciones. Queremos que se vea el color del producto arriba y abajo.",
    ],
    tasks: [
      [
        "Confirm the container and final dimensions.",
        "Confirma el envase y las medidas finales.",
      ],
      [
        "Get a dieline for each format.",
        "Consigue el plano de corte de cada formato.",
      ],
      [
        "Test a paper mockup at actual size.",
        "Prueba una maqueta de papel a tamaño real.",
      ],
      [
        "Check the front, seam, folds and barcode.",
        "Revisa el frente, la unión, los pliegues y el código de barras.",
      ],
      [
        "Approve the text for every variety.",
        "Aprueba los textos de cada variedad.",
      ],
      [
        "Confirm the proof, material and finish with the printer.",
        "Confirma la prueba, el material y el acabado con la imprenta.",
      ],
    ],
  },
  {
    lead: [
      "Plan the last post first. When a customer is ready to try the product, where should they go? That answer tells you what the first two posts have to establish.",
      "Planea primero la última publicación. Cuando alguien quiera probar el producto, ¿adónde debe ir? La respuesta te dice qué tienen que lograr las primeras dos piezas.",
    ],
    example: "apego",
    exampleImage: "apego",
    caption: [
      "For Apego Coffee the bottle stays familiar as the scene changes from a workout to a desk.",
      "En Apego Coffee la botella sigue siendo reconocible cuando la escena pasa del entrenamiento al escritorio.",
    ],
    chapters: [
      [
        ["Introduce a moment", "Presenta un momento"],
        [
          "Start with a situation the customer knows. For a bottle of cold brew, try a gym bag and a towel after a workout. Compose one vertical version for Stories and another for the feed. Leave room for a line of copy in both.",
          "Empieza con una situación conocida. Para un café frío, imagina una mochila y una toalla después de entrenar. Compón una versión vertical para historias y otra para el feed. Reserva espacio para un titular en ambas.",
        ],
      ],
      [
        ["Give the product a close-up", "Muestra el producto de cerca"],
        [
          "Bring the bottle forward. Let the buyer see the label, the size and what’s inside. Use a second frame to answer the question you hear most often, such as which flavors are available. Keep the same accent color or headline treatment from the opening scene.",
          "Acerca la botella para que se vean la etiqueta, el tamaño y el contenido. Usa la segunda imagen para responder una pregunta frecuente, por ejemplo qué sabores hay. Conserva un acento de color o el estilo del titular de la primera escena.",
        ],
      ],
      [
        ["Make the next step obvious", "Deja claro el siguiente paso"],
        [
          "Use the quietest background for the post that gives the release date and ordering route. If there are several stockists, show the nearest one for each audience. Check the link and read the whole sequence on a phone before scheduling it.",
          "Elige el fondo más limpio para comunicar la fecha y la forma de hacer el pedido. Si tienes varios puntos de venta, muestra el más cercano a cada público. Prueba el enlace y lee la secuencia completa en un celular antes de programarla.",
        ],
      ],
    ],
    sample: [
      "We’re releasing two cold brew flavors. We need an after-workout story, a carousel showing the flavors and a launch post that sends people to our order page. We have product photos and need art direction for the lifestyle shots.",
      "Vamos a lanzar dos sabores de café frío. Necesitamos una historia después de entrenar, un carrusel de sabores y una publicación que lleve a la página de pedidos. Tenemos fotos del producto y buscamos dirección de arte para las escenas de uso.",
    ],
    tasks: [
      [
        "Choose one action for launch day.",
        "Elige una acción para el día del lanzamiento.",
      ],
      [
        "Write one sentence for each post.",
        "Escribe una frase por publicación.",
      ],
      [
        "Plan product and lifestyle shots.",
        "Planifica tomas del producto y de su uso.",
      ],
      [
        "List the formats and crops for each channel.",
        "Enumera los formatos y recortes por canal.",
      ],
      ["Confirm release dates and links.", "Confirma fechas y enlaces."],
      ["Review the sequence on a phone.", "Revisa la secuencia en un celular."],
    ],
  },
];
