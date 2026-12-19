import type { Metadata } from "next";
import { COMPANY_INFO } from "@/data/catalog";
import { HomeCoatShowcase } from "@/components/marketing/HomeCoatShowcase";

export const metadata: Metadata = {
  title: `${COMPANY_INFO.productName} | ${COMPANY_INFO.taglines.caption}`,
  description: `${COMPANY_INFO.taglines.caption}. ${COMPANY_INFO.taglines.futureReadiness}`,
};

export default function HomePage() {
  return <HomeCoatShowcase />;
}
