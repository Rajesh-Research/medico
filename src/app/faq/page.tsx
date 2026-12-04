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
    "Answers about AVEERANEX Digital White Coat, deterministic AIVA, INR pricing with 18% GST, private Digital Skills Passports, and non-clinical scope.",
};

export default function FaqPage() {
  return (
    <div className="bg-white">
      <section className="border-b border-slate-200 bg-[var(--brand-grey)]/60 py-14 sm:py-18">
        <div className="mx-auto max-w-4xl space-y-4 px-4 sm:px-6 lg:px-8">
          <Badge variant="maroonSoft">Student &amp; Institution FAQ</Badge>
          <h1 className="text-3xl font-extrabold tracking-tight text-[var(--brand-slate)] sm:text-5xl">
            Frequently Asked Questions
          </h1>
          <p className="text-base leading-relaxed text-slate-600 sm:text-lg">
            Everything you need to know about our deterministic architecture,
            individual learning model, INR pricing, and verifiable badges.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
        {FAQ_GROUPS.map((group) => (
          <div key={group.id} className="space-y-4">
            <h2 className="flex items-center gap-2 text-xl font-extrabold text-[var(--brand-slate)]">
              <HelpCircle className="h-5 w-5 text-[var(--brand-maroon)]" />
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

        <div className="rounded-2xl border border-slate-200 bg-[var(--brand-grey)] p-6 text-center">
          <h3 className="text-lg font-bold text-[var(--brand-slate)]">
            Still have a specific question?
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Reach out to AVEERANEX Support for billing, technical accessibility,
            or institutional queries.
          </p>
          <Button asChild className="mt-4">
            <Link href="/contact">Contact Support</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
