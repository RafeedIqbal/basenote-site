import ProductPage from "@/components/site/ProductPages";
import { pageMetadata } from "@/lib/cms/public";

export const generateMetadata = () => pageMetadata("starter-kit");

export default function Page() {
  return <ProductPage page="starter-kit" />;
}
