import { redirect } from "next/navigation";

// Redirect root to the public homepage under the (public) route group
export default function RootPage() {
  redirect("/home");
}
