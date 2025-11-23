import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLoaderData,
} from "react-router";
import { db } from "./db";
import { workspaces, statuses } from "./db/schema";
import { asc, eq } from "drizzle-orm";
import "./index.css";
import DashboardLayout from "./layouts/DashboardLayout";
import { NOTION_COLORS } from "./lib/constants";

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
    
    // Insert workspace
    const [newWorkspace] = await db.insert(workspaces).values({ name, icon }).returning();
    
    // Create default statuses for the new workspace
    const defaultStatuses = [
      { label: "To Do", color: NOTION_COLORS[0], order: 0, workspaceId: newWorkspace.id },
      { label: "In Progress", color: NOTION_COLORS[5], order: 1, workspaceId: newWorkspace.id },
      { label: "Done", color: NOTION_COLORS[4], order: 2, workspaceId: newWorkspace.id },
    ];
    
    await db.insert(statuses).values(defaultStatuses);
    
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
  return (
      <DashboardLayout workspaces={workspaces}>
        <Outlet />
      </DashboardLayout>
  );
}
