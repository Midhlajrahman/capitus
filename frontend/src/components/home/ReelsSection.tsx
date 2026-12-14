import { getReels } from "@/lib/cms";
import { Reels } from "./Reels";

/** Instagram reels: loads them from the backend (cached, refreshed on save). Hidden until at least one is active. */
export async function ReelsSection() {
  const reels = await getReels();
  return reels.length > 0 ? <Reels reels={reels} /> : null;
}
