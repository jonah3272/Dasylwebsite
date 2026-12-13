import { Journal, meta, type Params } from "@/app/Journal";
export async function generateMetadata({ params }: Params) {
  return meta(true, (await params).slug);
}
export default async function Page({ params }: Params) {
  return <Journal es={true} slug={(await params).slug} />;
}
