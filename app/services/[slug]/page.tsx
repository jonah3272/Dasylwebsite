import { Journal, meta, type Params } from "@/app/Journal";
export async function generateMetadata({ params }: Params) {
  return meta(false, false, (await params).slug);
}
export default async function Page({ params }: Params) {
  return <Journal es={false} guide={false} slug={(await params).slug} />;
}
