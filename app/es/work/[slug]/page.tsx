import { studySlug, study } from "@/app/directory";
import { Duet } from "@/app/Duet";
import { notFound } from "next/navigation";
import { CaseStudy } from "@/app/Portfolio";
import { projects } from "@/app/projects";
import { pageMeta, Structured } from "@/app/Seo";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  if (slug === studySlug) return pageMeta(true, undefined, study);
  const p = projects.find((p) => p.slug === slug);
  return p ? pageMeta(true, p) : {};
}
export default async function Page({ params }: Props) {
  const { slug } = await params;
  if (slug === studySlug)
    return (
      <>
        <Structured es={true} entry={study} />
        <Duet es={true} />
      </>
    );
  const index = projects.findIndex((p) => p.slug === slug);
  if (index < 0) notFound();
  return (
    <>
      <Structured es={true} project={projects[index]} />
      <CaseStudy es={true} index={index} />
    </>
  );
}
