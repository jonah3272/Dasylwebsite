import { Home } from "@/app/Portfolio";
import { pageMeta, Structured } from "@/app/Seo";
export const metadata = pageMeta(false);
export default function Page() {
  return (
    <>
      <Structured es={false} />
      <Home es={false} />
    </>
  );
}
