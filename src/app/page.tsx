import { approvedAvailability } from "@/lib/availability";
import HomeClient from "./home-client";

export default function HomePage() {
  return <HomeClient initialAvailability={approvedAvailability()} />;
}
