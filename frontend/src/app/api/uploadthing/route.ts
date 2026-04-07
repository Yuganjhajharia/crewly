import { createRouteHandler } from "uploadthing/next";
import { ourFileRouter } from "./core";

// Diagnostic log (visible in Vercel Logs, not the browser)
console.log("UploadThing API Initialization - Token is", 
  process.env.UPLOADTHING_TOKEN ? "PRESENT" : "MISSING from environment"
);

// Export routes for Next App Router
export const { GET, POST } = createRouteHandler({
  router: ourFileRouter,
});