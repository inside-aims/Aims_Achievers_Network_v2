import { pageMetadata } from "@/lib/seo";
import {Metadata} from "next";
import OutletsListing from "@/components/features/outlets/outlets-listing";

export const metadata: Metadata = pageMetadata({
  title: "Outlets",
  description:
    "Trusted outlets for award plaques and trophies in Ghana. See their work and contact them directly.",
  path: "/outlets",
});

const OutletsPage = () => {
  return(
    <div id={"outlets"} className={"feature"}>
      <OutletsListing/>
    </div>
  )
}
export default OutletsPage