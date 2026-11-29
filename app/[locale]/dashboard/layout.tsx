import { getLocale } from "next-intl/server";

import { auth } from "@/lib/auth";
import { redirect } from "@/i18n/navigation";
import { NavBar } from "@/components/nav-bar";
import { AutoRefresh } from "@/components/auto-refresh";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [session, locale] = await Promise.all([auth(), getLocale()]);
  if (!session?.user) {
    redirect({ href: "/login", locale });
    return null;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <AutoRefresh />
      <NavBar user={{ name: session.user.name ?? null, email: session.user.email ?? "" }} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8 3xl:max-w-[1600px] 3xl:px-12">
        {children}
      </main>
    </div>
  );
}
