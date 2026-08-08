import { Outlet } from "react-router";
import { cloudflareContext } from "~/lib/context";
import type { Route } from "./+types/route";
import { LandingFooter } from "./components/footer";
import { LandingHeader } from "./components/header";

export const loader = ({ context }: Route.LoaderArgs) => {
  const contactEmail = context.get(cloudflareContext).env.CONTACT_EMAIL;
  return { contactEmail };
};

export default function LandingLayout({ loaderData }: Route.ComponentProps) {
  return (
    <div className="min-h-screen">
      <LandingHeader />
      <main>
        <Outlet />
      </main>
      <LandingFooter contactEmail={loaderData.contactEmail} />
    </div>
  );
}
