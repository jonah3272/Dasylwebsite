import { notFound } from "next/navigation";
import { CaseStudy } from "@/app/Portfolio";
import { projects } from "@/app/projects";
import { pageMeta, Structured } from "@/app/Seo";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const p = projects.find((p) => p.slug === slug);
  return p ? pageMeta(true, p) : {};
}
export default async function Page({ params }: Props) {
  const { slug } = await params;
  const index = projects.findIndex((p) => p.slug === slug);
  if (index < 0) notFound();
  return (
    <>
      <Structured es={true} project={projects[index]} />
      <CaseStudy es={true} index={index} />
    </>
  );
}
