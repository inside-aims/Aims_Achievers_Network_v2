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
    <div id={"nominations"} className={"feature"}>
      <Suspense fallback={<div className="flex h-[50vh] items-center justify-center">Loading nomination process...</div>}>
        <NominationProcess/>
      </Suspense>
    </div>
  )
}
export default NominationsPage