import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLoaderData,
} from "react-router";
import { db } from "./db";
import { workspaces } from "./db/schema";
import { asc, eq } from "drizzle-orm";
import "./index.css";
import DashboardLayout from "./layouts/DashboardLayout";

export async function loader() {
  const allWorkspaces = await db.select().from(workspaces).orderBy(asc(workspaces.order));
  return { workspaces: allWorkspaces };
}

export async function action({ request }) {
  const formData = await request.formData();
  const intent = formData.get("intent");

  if (intent === "create_workspace") {
    const name = formData.get("name");
    const icon = formData.get("icon") || "📁";
    await db.insert(workspaces).values({ name, icon });
    return null;
  }

  if (intent === "delete_workspace") {
    const id = formData.get("id");
    await db.delete(workspaces).where(eq(workspaces.id, id));
    return null;
  }

  return null;
}

export function Layout({ children }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  const { workspaces } = useLoaderData();
  // Pass workspaces to DashboardLayout via context or props if possible, 
  // but DashboardLayout currently uses WorkspaceContext.
  // We need to refactor DashboardLayout to accept props or useRouteLoaderData.
  // For now, let's wrap Outlet in DashboardLayout and pass data.
  
  return (
      <DashboardLayout workspaces={workspaces}>
        <Outlet />
      </DashboardLayout>
  );
}
