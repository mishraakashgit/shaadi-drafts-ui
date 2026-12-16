import { describe, expect, it } from "vitest";
import { formatRupees } from "@/lib/format";
import { dulheRaja } from "./dulhe-raja";

describe("Dulhe Raja", () => {
  it("is priced at ₹999", () => {
    expect(formatRupees(dulheRaja.price)).toBe("₹999");
  });
});
