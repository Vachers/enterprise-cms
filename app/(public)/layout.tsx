import { PublicNav } from "@/components/public/nav";
import { PublicFooter } from "@/components/public/footer";
import { auth } from "@/lib/auth/auth";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  return (
    <div className="flex min-h-screen flex-col">
      <PublicNav user={session?.user as any} />
      <main className="flex-1">{children}</main>
      <PublicFooter />
    </div>
  );
}
