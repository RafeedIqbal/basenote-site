import { pageMetadata } from "@/lib/cms/public";
import LandingPage from "@/components/site/LandingPage";
import PageIdentity from "@/components/site/PageIdentity";

export const generateMetadata = async () => ({
  ...await pageMetadata("home"),
  verification: { other: { "msvalidate.01": "5A0968F5D5A5B371784E8CBC8BDFDCB2" } }
});

export default function Page() {
  return (
    <>
      <PageIdentity page="home" />
      <LandingPage />
    </>
  );
}
