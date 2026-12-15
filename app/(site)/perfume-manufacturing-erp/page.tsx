import ProductPage from "@/components/site/ProductPages";
import { pageMetadata } from "@/lib/cms/public";

export const generateMetadata = () => pageMetadata("perfume-manufacturing-erp");

export default function Page() {
  return <ProductPage page="perfume-manufacturing-erp" />;
}
