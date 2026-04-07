import { createRouteHandler } from "uploadthing/next";
import { ourFileRouter } from "./core";

// Robust Diagnostic Logging
const hasSecret = !!process.env.UPLOADTHING_SECRET;
const hasAppId = !!process.env.UPLOADTHING_APP_ID;

console.log("UploadThing API - Auth Status:", {
  secret: hasSecret ? "PRESENT" : "MISSING",
  appId: hasAppId ? "PRESENT" : "MISSING",
  token: process.env.UPLOADTHING_TOKEN ? "PRESENT" : "MISSING"
});

// Export routes for Next App Router
export const { GET, POST } = createRouteHandler({
  router: ourFileRouter,
  // Explicitly passing config to ensure no environment variance
  config: {
    token: process.env.UPLOADTHING_TOKEN,
  }
});