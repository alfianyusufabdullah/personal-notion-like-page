import { index, route, type RouteConfig } from "@react-router/dev/routes";

export default [
    index("routes/home.jsx"),
    route("workspace/:workspaceId", "routes/workspace.jsx"),
] satisfies RouteConfig;
