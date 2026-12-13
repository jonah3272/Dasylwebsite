import type { Metadata } from "next";
import { categories, projects, imagePath, type Project } from "./projects";

export const origin = "https://dasyl-suman.statler.chatgpt.site";
function details(es: boolean, project?: Project) {
  const l = es ? 1 : 0;
  const services = project?.categories.map((c) => categories[c][l]) ?? [];
  const disciplines = new Intl.ListFormat(es ? "es" : "en", {
    style: "long",
    type: "conjunction",
  }).format(services);
  const title = project
    ? project.name + " · " + disciplines + " | Dasyl Suman"
    : es
      ? "Dasyl Suman | Branding, packaging y redes sociales en Bolivia"
      : "Dasyl Suman | Brand Identity, Packaging & Social Media Design";
  const description = project
    ? es
      ? `${project.name}, un proyecto de ${disciplines.toLowerCase()} para ${project.industry[1].toLowerCase()}. ${project.alt[1]}.`
      : `${project.name}, a ${disciplines.toLowerCase()} project for ${project.industry[0].toLowerCase()}. ${project.alt[0]}.`
    : es
      ? "Dirección de arte, diseño de identidad visual, envases y campañas para redes sociales. Explora el trabajo de Dasyl Suman en Santa Cruz de la Sierra y cotiza tu proyecto."
      : "Explore brand identity, packaging and social media campaigns by Dasyl Suman, an independent art director in Santa Cruz, Bolivia. Get a custom project quote.";
  const suffix = project ? "/work/" + project.slug : "";
  const english = origin + (suffix || "/"),
    spanish = origin + "/es" + suffix;
  return {
    title,
    description,
    spanish,
    english,
    url: es ? spanish : english,
    image: origin + imagePath(project?.slug || "frutiva"),
  };
}
export function pageMeta(es: boolean, project?: Project): Metadata {
  const { title, description, spanish, english, url, image } = details(
    es,
    project,
  );
  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: { es: spanish, en: english, "x-default": english },
    },
    openGraph: {
      title,
      description,
      type: "website",
      url,
      siteName: "Dasyl Suman",
      locale: es ? "es_BO" : "en_US",
      alternateLocale: es ? "en_US" : "es_BO",
      images: [
        {
          url: image,
          alt: project?.alt[es ? 1 : 0] || "Frutiva Açaí · Dasyl Suman",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}
export function Structured({
  es,
  project,
}: {
  es: boolean;
  project?: Project;
}) {
  const { url, description, image } = details(es, project);
  const person = {
    "@type": "Person",
    "@id": origin + "/#dasyl",
    name: "Dasyl Suman",
    jobTitle: es
      ? "Directora de arte y diseñadora industrial"
      : "Art director and industrial designer",
    url: es ? origin + "/es" : origin + "/",
    image: origin + imagePath("dasyl"),
    homeLocation: { "@type": "City", name: "Santa Cruz de la Sierra, Bolivia" },
    knowsAbout: categories.map((c) => c[es ? 1 : 0]),
    sameAs: [
      "https://www.instagram.com/dasylsumanp/",
      "https://www.behance.net/dasylsuman",
      "https://www.linkedin.com/in/dasyl-suman-ponce-aa8047138/",
    ],
  };
  const item = project
    ? { "@type": "CreativeWork", name: project.name, image, creator: person }
    : {
        "@type": "CollectionPage",
        name: "Dasyl Suman",
        about: person,
        mainEntity: {
          "@type": "ItemList",
          itemListElement: projects.map((p, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: p.name,
            url: details(es, p).url,
          })),
        },
      };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          ...item,
          inLanguage: es ? "es" : "en",
          url,
          description,
        }).replace(/</g, "\\u003c"),
      }}
    />
  );
}
