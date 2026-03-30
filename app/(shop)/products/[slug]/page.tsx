import { ProductDetailContent } from "@/components/shop-client";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return <ProductDetailContent slug={slug} />;
}
