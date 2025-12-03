// convex/convex.config.ts
import { defineApp } from "convex/server";
import r2 from "@convex-dev/r2/convex.config";
import agent from "@convex-dev/agent/convex.config";
import polar from "@convex-dev/polar/convex.config";
import presence from "@convex-dev/presence/convex.config";

const app = defineApp();
app.use(r2);
app.use(agent);
app.use(polar);
app.use(presence);

export default app;