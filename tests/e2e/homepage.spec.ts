import { test, expect } from "@playwright/test";

test.describe("Homepage", () => {
  test("loads successfully", async ({ page }) => {
    await page.goto("/home");
    await expect(page).toHaveTitle(/Enterprise CMS/i);
  });

  test("navigation links work", async ({ page }) => {
    await page.goto("/home");
    await page.click("text=Technology");
    await expect(page).toHaveURL(/category\/technology/);
  });

  test("search page works", async ({ page }) => {
    await page.goto("/search");
    await expect(page.locator("input[type=text], input[placeholder*='Search']")).toBeVisible();
  });
});

test.describe("Authentication", () => {
  test("login page renders", async ({ page }) => {
    await page.goto("/login");
    await expect(page.locator("button", { hasText: "Continue with Google" })).toBeVisible();
    await expect(page.locator("button", { hasText: "Continue with GitHub" })).toBeVisible();
    await expect(page.locator("button", { hasText: "Send Magic Link" })).toBeVisible();
  });

  test("email field validates on submit", async ({ page }) => {
    await page.goto("/login");
    await page.click("button", { hasText: "Send Magic Link" });
    // With empty email, button should be disabled
    const button = page.locator("button", { hasText: "Send Magic Link" });
    await expect(button).toBeDisabled();
  });
});
