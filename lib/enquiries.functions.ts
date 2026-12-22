import { createServerFn } from "@tanstack/react-start";
import { tourEnquirySchema } from "./enquiries";

export const submitTourEnquiry = createServerFn({ method: "POST" })
  .inputValidator((data) => tourEnquirySchema.parse(data))
  .handler(async ({ data }) => {
    const { saveTourEnquiry } = await import("./enquiries.server");
    return saveTourEnquiry(data);
  });
