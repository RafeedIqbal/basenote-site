import ProductPage from "@/components/site/ProductPages";
import { pageMetadata } from "@/lib/cms/public";

export const generateMetadata = () => pageMetadata("blend-engine");

export default function Page() {
  return <ProductPage page="blend-engine" />;
}
