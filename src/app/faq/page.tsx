import type { Metadata } from "next";
import Link from "next/link";
import { HelpCircle } from "lucide-react";
import { FAQ_GROUPS } from "@/data/catalog";
import { NonClinicalNotice } from "@/components/marketing/NonClinicalNotice";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description:
    "Clear answers on AVEERANEX AI-Ready Medico 2030, AIVA, INR pricing with 18% GST, and verifiable badges.",
};

export default function FaqPage() {
  return (
    <div className="bg-[#222629] text-[#FFFFFF]">
      <section className="border-b border-[#474B4F] bg-[#1E2225] py-14 sm:py-16">
        <div className="mx-auto max-w-4xl space-y-4 px-4 sm:px-6 lg:px-8">
          <Badge variant="maroonSoft">Program &amp; Institution FAQ</Badge>
          <h1 className="text-3xl font-bold tracking-tight text-[#FFFFFF] sm:text-5xl">
            Frequently Asked Questions
          </h1>
          <p className="text-base leading-relaxed text-[#D4D7D9] sm:text-lg">
            Simple answers about how the learning platform, INR pricing, and
            digital badges work.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
        {FAQ_GROUPS.map((group) => (
          <div key={group.id} className="space-y-4">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#FFFFFF] sm:text-xl">
              <HelpCircle className="h-5 w-5 text-[#86C232]" />
              {group.title}
            </h2>
            <Accordion type="single" collapsible className="space-y-3">
              {group.items.map((item, index) => (
                <AccordionItem
                  key={item.question}
                  value={`${group.id}-${index}`}
                >
                  <AccordionTrigger>{item.question}</AccordionTrigger>
                  <AccordionContent>{item.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        ))}

        <NonClinicalNotice includeSyntheticNotice />

        <div className="rounded-xl border border-[#474B4F] bg-[#2A2E32] p-6 text-center">
          <h3 className="text-lg font-bold text-[#FFFFFF]">
            Still have a question?
          </h3>
          <p className="mt-1 text-sm text-[#D4D7D9]">
            Message AVEERANEX Support for billing, accessibility, or institution
            questions.
          </p>
          <Button asChild className="mt-4">
            <Link href="/contact">Contact Support</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
