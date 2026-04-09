import { describe, it, expect } from "vitest";
import {
  slugify,
  calculateReadingTime,
  formatNumber,
  truncate,
  getInitials,
  calculateSeoScore,
} from "@/lib/utils";

describe("slugify", () => {
  it("converts title to slug", () => {
    expect(slugify("Hello World")).toBe("hello-world");
    expect(slugify("Next.js 14 App Router")).toBe("nextjs-14-app-router");
    expect(slugify("  Trailing Spaces  ")).toBe("trailing-spaces");
    expect(slugify("Multiple---Dashes")).toBe("multiple-dashes");
  });
});

describe("calculateReadingTime", () => {
  it("calculates reading time correctly", () => {
    const shortText = "word ".repeat(100);
    expect(calculateReadingTime(shortText)).toBe(1);
    const mediumText = "word ".repeat(400);
    expect(calculateReadingTime(mediumText)).toBe(2);
  });
});

describe("formatNumber", () => {
  it("formats numbers with K/M suffix", () => {
    expect(formatNumber(999)).toBe("999");
    expect(formatNumber(1000)).toBe("1.0K");
    expect(formatNumber(1500)).toBe("1.5K");
    expect(formatNumber(1_000_000)).toBe("1.0M");
  });
});

describe("truncate", () => {
  it("truncates text at specified length", () => {
    expect(truncate("Hello World", 5)).toBe("Hello…");
    expect(truncate("Short", 100)).toBe("Short");
  });
});

describe("getInitials", () => {
  it("extracts initials from name", () => {
    expect(getInitials("John Doe")).toBe("JD");
    expect(getInitials("Alice")).toBe("A");
    expect(getInitials(null)).toBe("?");
  });
});

describe("calculateSeoScore", () => {
  it("returns 0 for empty data", () => {
    const { score } = calculateSeoScore({});
    expect(score).toBe(0);
  });

  it("returns perfect score for complete data", () => {
    const { score } = calculateSeoScore({
      title: "This is a perfect SEO title for testing",
      description: "This is a perfect meta description that is exactly the right length for SEO purposes and optimization",
      coverImage: "https://example.com/image.jpg",
      keywords: ["keyword1", "keyword2", "keyword3"],
      content: "word ".repeat(400),
    });
    expect(score).toBeGreaterThanOrEqual(80);
  });
});
