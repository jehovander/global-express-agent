import { getBusinessConfig, toPublicConfig } from "@/lib/business-config";
import PageContent from "@/components/PageContent";

export default function Home() {
  const business = toPublicConfig(getBusinessConfig());
  const sourceUrl = process.env.SOURCE_REPO_URL ?? "https://github.com/jehovander/global-express-agent";

  return <PageContent business={business} sourceUrl={sourceUrl} />;
}
