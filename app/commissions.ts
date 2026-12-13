import type { Pair } from "./directory";
export type ServiceStory = {
  heading: [Pair, Pair];
  intro: Pair;
  invitation: Pair;
  time: Pair;
  prints: [string, string, string][];
  scope: [Pair, Pair][];
  questions: [Pair, Pair][];
};
export const commissions: ServiceStory[] = [
  {
    heading: [
      ["Brand", "Identidad"],
      ["identity", "visual"],
    ],
    intro: [
      "I design logos, type and color systems for new brands and rebrands. Bring me the first place your customer will see your name. That’s where we’ll test the identity.",
      "Diseño logotipos y sistemas de marca para lanzamientos y rediseños. Cuéntame dónde va a ver tu nombre un cliente por primera vez. Ahí pondremos a prueba la identidad.",
    ],
    invitation: ["Plan my identity", "Cotizar mi identidad"],
    time: ["Usually 3–6 weeks", "Entre 3 y 6 semanas"],
    prints: [
      ["amazu", "amazu-plum", "amazu-tag"],
      ["hera", "hera-desk", "hera-cards"],
      ["frutiva", "frutiva", "frutiva-sign"],
    ],
    scope: [
      [
        ["Creative direction", "Dirección creativa"],
        [
          "We’ll compare the alternatives your customer sees and decide which cues to keep or challenge. For two açaí brands, a different audience led to two very different decisions about lettering.",
          "Comparamos las alternativas que ve tu cliente y elegimos qué códigos de la categoría conservar o romper. Al trabajar con dos marcas de açaí, el público de cada una me llevó a dibujar letras muy distintas.",
        ],
      ],
      [
        ["Logo and visual language", "Logo y lenguaje visual"],
        [
          "I develop the main mark, compact versions, a type hierarchy and a working palette. We review them at the scale of an avatar, a printed card and your most visible application.",
          "Desarrollo el logotipo, sus versiones compactas, la jerarquía tipográfica y la paleta. Los revisamos a escala de una foto de perfil, una tarjeta y la aplicación más visible de tu marca.",
        ],
      ],
      [
        ["A guide for your team", "Manual para tu equipo"],
        [
          "We agree on the templates you’ll use most. I deliver the logo files and a guide showing how to place the mark, combine colors and set type on those pieces.",
          "Elegimos las plantillas de uso frecuente. Te entrego los archivos del logo y una guía que muestra cómo ubicar la marca, combinar colores y componer los textos en esas piezas.",
        ],
      ],
    ],
    questions: [
      [
        [
          "Can you refresh an existing identity?",
          "¿Puedes renovar una identidad existente?",
        ],
        [
          "Yes. Send the assets you already use and two examples of where they fall short. We’ll decide which recognizable details to keep and how much of the system needs to change.",
          "Sí. Envíame los archivos que usas y dos ejemplos donde la identidad se queda corta. Así definimos qué rasgos conservar y cuánto necesita cambiar el sistema.",
        ],
      ],
      [
        [
          "What determines a branding quote?",
          "¿Cómo se calcula el presupuesto de branding?",
        ],
        [
          "The starting point, number of applications and depth of the guidelines make the biggest difference. Tell me which pieces have to be ready on launch day and which can wait.",
          "Influyen el punto de partida, la cantidad de aplicaciones y el nivel de detalle del manual. Cuéntame qué piezas necesitas para el lanzamiento y cuáles pueden esperar.",
        ],
      ],
      [
        [
          "Can we include packaging or launch content?",
          "¿Podemos incluir envases o piezas para el lanzamiento?",
        ],
        [
          "Yes. Choose the extra services in the brief and list the products and channels. We can test the identity on your actual formats while it’s still taking shape.",
          "Sí. Añade esos servicios al brief e indica los productos y canales. Podemos probar la identidad en los formatos reales mientras la desarrollamos.",
        ],
      ],
    ],
  },
  {
    heading: [
      ["Packaging", "Diseño de"],
      ["design", "envases"],
    ],
    intro: [
      "I design labels, boxes and packaging for food and beverage brands. I use my training in industrial design to work with the shape of your container, the way it opens and the space it has on the shelf.",
      "Diseño etiquetas, cajas y envases para marcas de alimentos y bebidas. Mi formación en diseño industrial me ayuda a trabajar con la forma del envase, la apertura y el espacio que ocupa en el estante.",
    ],
    invitation: ["Plan my packaging", "Cotizar mis envases"],
    time: ["Usually 3–8 weeks", "Entre 3 y 8 semanas"],
    prints: [
      ["epicurean", "epicurean", "epicurean-tote"],
      ["colossus", "colossus-pool", "colossus-drink"],
      ["frutiva", "frutiva-bowl", "frutiva-drink"],
    ],
    scope: [
      [
        ["The first pack", "El primer envase"],
        [
          "We start with one product. I map the front, back and seam onto the supplier’s template and test the name, variety and key information on a mockup at actual size.",
          "Partimos de un producto. Trazo el frente, el dorso y la unión sobre el plano del proveedor. Pruebo el nombre, la variedad y la información principal en una maqueta a tamaño real.",
        ],
      ],
      [
        ["A family on the shelf", "Una familia en el estante"],
        [
          "I line the variants up together. In the Colossus range, the illustration stays fixed while a band of color makes each flavor easy to find. For your range we’ll test which cue is clearest.",
          "Vemos las variedades juntas. En las latas de Colossus mantuve la ilustración en su sitio y usé una franja de color para distinguir los sabores. En tu línea probaremos qué señal se entiende mejor.",
        ],
      ],
      [
        ["Artwork for the printer", "Artes finales para imprenta"],
        [
          "I prepare the agreed formats to the printer’s specifications and organize the files by size and variant. We check the proof against the design before you approve the run.",
          "Preparo los formatos acordados según las especificaciones de la imprenta y ordeno los archivos por tamaño y variedad. Revisamos la prueba antes de que apruebes la tirada.",
        ],
      ],
    ],
    questions: [
      [
        [
          "Do I need a printer before we start?",
          "¿Necesito tener imprenta para comenzar?",
        ],
        [
          "We can explore a concept with dimensions and a photograph. For production artwork, I’ll need the final dieline, the material and the technical requirements from your supplier.",
          "Podemos explorar el concepto con medidas y una foto. Para preparar los artes finales necesito el plano de corte definitivo, el material y los requisitos técnicos del proveedor.",
        ],
      ],
      [
        ["Can you design just the label?", "¿Puedes diseñar solo la etiqueta?"],
        [
          "Yes. Send your current logo, the container dimensions, a photo and the approved text. Include every size and flavor so I can quote the adaptations separately.",
          "Sí. Envíame tu logo, las medidas del envase, una foto y los textos aprobados. Incluye todos los tamaños y sabores para cotizar las adaptaciones por separado.",
        ],
      ],
      [
        [
          "Does the estimate include printing?",
          "¿El presupuesto incluye la impresión?",
        ],
        [
          "The design estimate covers the agreed artwork and mockups. Production quantities, materials and printing costs are quoted by your supplier.",
          "La propuesta de diseño incluye los artes y mockups acordados. El proveedor cotiza los materiales y la impresión según la cantidad de unidades.",
        ],
      ],
    ],
  },
  {
    heading: [
      ["Social media", "Diseño para"],
      ["design", "redes"],
    ],
    intro: [
      "I art direct social campaigns and design posts, carousels and stories for Instagram and Facebook. We start with one clear idea and give each format a different job.",
      "Dirijo campañas y diseño publicaciones, carruseles e historias para Instagram y Facebook. Partimos de una idea clara y le damos a cada formato una tarea distinta.",
    ],
    invitation: ["Plan my campaign", "Cotizar mi campaña"],
    time: ["One launch or monthly", "Por campaña o por mes"],
    prints: [
      ["tomate", "tomate", "tomate-coffee"],
      ["apego", "apego", "apego"],
      ["vitalia", "vitalia", "vitalia"],
    ],
    scope: [
      [
        ["Campaign idea", "Concepto de campaña"],
        [
          "We choose the action you want people to take. I plan the sequence around it and make a shot list that accounts for crops, headlines and the space a story needs.",
          "Definimos la acción que te interesa. Ordeno las publicaciones en función de ese objetivo y preparo una lista de tomas que contempla los recortes, los titulares y el espacio de una historia.",
        ],
      ],
      [
        ["Art direction by format", "Dirección de arte por formato"],
        [
          "A cover earns a second look. A carousel can explain a product. A story makes the next step easy to find. We review the sequence together on a phone before delivery.",
          "Una portada invita a mirar de nuevo. Un carrusel puede explicar el producto. Una historia facilita el siguiente paso. Revisamos la secuencia completa en el celular antes de la entrega.",
        ],
      ],
      [
        ["A kit for the next release", "Recursos para la próxima publicación"],
        [
          "I prepare the exports, copy and reusable layouts we’ve agreed on. If you have an in-house team, we can build the templates around its publishing calendar.",
          "Preparo los archivos, textos y plantillas reutilizables que acordemos. Si ya tienes un equipo interno, podemos organizar las piezas según su calendario de publicaciones.",
        ],
      ],
    ],
    questions: [
      [
        [
          "Can you work with my existing brand guidelines?",
          "¿Puedes trabajar con mi manual de marca?",
        ],
        [
          "Yes. Send your manual, recent posts and any photography you own. I’ll use those to propose a direction that fits your brand and the campaign’s purpose.",
          "Sí. Envíame tu manual, publicaciones recientes y las fotos que puedas utilizar. Con ese material te propongo una dirección alineada con la marca y el objetivo de la campaña.",
        ],
      ],
      [
        [
          "Can I hire you for a single launch?",
          "¿Puedo contratarte para un solo lanzamiento?",
        ],
        [
          "Yes. Share the release date, platforms, formats and number of pieces. I can also plan recurring design work if your team needs a monthly calendar.",
          "Sí. Indica la fecha, las plataformas, los formatos y el número de piezas. Si necesitas publicaciones recurrentes, también podemos armar un calendario mensual.",
        ],
      ],
      [
        ["What if I don’t have photos yet?", "¿Y si todavía no tengo fotos?"],
        [
          "Show me the product and where you’ll use the images. We can scope a shot list, photo direction or a graphic approach before production begins.",
          "Muéstrame el producto y dónde usarás las imágenes. Podemos definir las tomas, la dirección de fotografía o una propuesta gráfica antes de iniciar la producción.",
        ],
      ],
    ],
  },
];
