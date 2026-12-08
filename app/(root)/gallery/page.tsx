import { pageMetadata } from "@/lib/seo";
import Gallery from "@/components/features/gallery/gallery";
import {Metadata} from "next";

export const metadata: Metadata = pageMetadata({
  title: "Gallery",
  description:
    "Photos from awards nights run on Aims Achievers Network: red carpets, winners, performances and the people behind them.",
  path: "/gallery",
});

const GalleryPage = () => {
  return(
    <div id={"gallery"}>
      <Gallery/>
    </div>
  )
}
export default GalleryPage