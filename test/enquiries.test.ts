import { describe, expect, it } from "vitest";
import { tourEnquirySchema } from "@/lib/enquiries";

const validEnquiry = {
  name: "Sofia Rossi",
  email: "sofia@example.com",
  preferredDate: "2027-05-18",
  guests: "2",
  tour: "etna",
  message: "We would love a vineyard lunch.",
  trap: "",
};

describe("tour enquiry validation", () => {
  it("accepts a complete enquiry and converts the guest count to a number", () => {
    const result = tourEnquirySchema.parse(validEnquiry);
    expect(result.guests).toBe(2);
    expect(result.tour).toBe("etna");
  });

  it("rejects an invalid email and a message over 1500 characters", () => {
    expect(tourEnquirySchema.safeParse({ ...validEnquiry, email: "not-an-email" }).success).toBe(
      false,
    );
    expect(
      tourEnquirySchema.safeParse({ ...validEnquiry, message: "x".repeat(1501) }).success,
    ).toBe(false);
  });

  it("rejects unsupported tours and guest counts outside 1 to 20", () => {
    expect(tourEnquirySchema.safeParse({ ...validEnquiry, tour: "unknown" }).success).toBe(false);
    expect(tourEnquirySchema.safeParse({ ...validEnquiry, guests: 0 }).success).toBe(false);
    expect(tourEnquirySchema.safeParse({ ...validEnquiry, guests: 21 }).success).toBe(false);
  });
});
