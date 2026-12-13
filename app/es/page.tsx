import { Home } from "@/app/Portfolio";
import { pageMeta, Structured } from "@/app/Seo";
export const metadata = pageMeta(true);
export default function Page() {
  return (
    <>
      <Structured es={true} />
      <Home es={true} />
    </>
  );
}
