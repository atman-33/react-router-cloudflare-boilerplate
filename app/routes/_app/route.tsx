import { Outlet, redirect } from "react-router";
import { Footer } from "~/components/layout/footer";
import { getAuth } from "~/lib/auth/auth.server";
import { cloudflareContext } from "~/lib/context";
import { Header } from "~/routes/_app/components/header";
import type { Route } from "./+types/route";

export const loader = async ({ request, context }: Route.LoaderArgs) => {
  // Check authentication
  const auth = getAuth(context);
  const session = await auth.api.getSession({ headers: request.headers });

  if (!session?.user) {
    // Redirect unauthenticated users to the top page
    throw redirect("/");
  }

  const contactEmail = context.get(cloudflareContext).env.CONTACT_EMAIL;
  return {
    contactEmail,
    user: session.user,
  };
};

const AppLayout = ({ loaderData }: Route.ComponentProps) => (
  <>
    <Header />
    <Outlet />
    <Footer contactEmail={loaderData.contactEmail} />
  </>
);

export default AppLayout;
