import ProductPage from "@/components/site/ProductPages";
import { pageMetadata } from "@/lib/cms/public";

export const generateMetadata = () => pageMetadata("alchemy-engine");

export default function Page() {
  return <ProductPage page="alchemy-engine" />;
}
