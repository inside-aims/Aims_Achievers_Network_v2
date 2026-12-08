import { pageMetadata } from "@/lib/seo";
import NominationProcess from "@/components/features/nominations/nomination-process";
import {Metadata} from "next";
import { Suspense } from "react";

export const metadata: Metadata = pageMetadata({
  title: "Nominations",
  description:
    "Events taking nominations right now. Put someone forward in a few steps; the organizer reviews every entry before it goes live.",
  path: "/nominations",
});

const NominationsPage = () => {
  return(
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <NominationProcess />
    </Suspense>
  )
}
export default NominationsPage