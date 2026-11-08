import { expect, test, Page } from "@playwright/test";

const EM_DASH = "\u2014";

async function noHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => {
    const doc = document.documentElement;
    return {
      scrollWidth: doc.scrollWidth,
      innerWidth: window.innerWidth,
    };
  });
  expect(overflow.scrollWidth, "horizontal overflow detected").toBeLessThanOrEqual(
    overflow.innerWidth + 1,
  );
}

async function noEmDashInDom(page: Page) {
  const bodyText = await page.evaluate(() => document.body.innerText);
  expect(bodyText, "em-dash found in rendered UI").not.toContain(EM_DASH);
}

// Register a 10K runner and return the generated BIB.
async function registerRunner10K(page: Page): Promise<string> {
  await page.goto("/register");
  await expect(page.getByTestId("reg-cat-card-10K")).toBeVisible();
  await page.getByTestId("reg-cat-card-10K").locator("a").click();
  await page.waitForURL(/\/register\/10K/);

  // Open and close the size chart modal.
  await page.getByTestId("reg-open-sizechart").click();
  await expect(page.getByTestId("sizechart-modal")).toBeVisible();
  await page.getByTestId("sizechart-modal-close").click();
  await expect(page.getByTestId("sizechart-modal")).toHaveCount(0);

  await page.getByTestId("reg-form-name").fill("QA Runner Test");
  await page.getByTestId("reg-form-nik").fill("3171000000100001");
  await page.getByTestId("reg-form-gender-perempuan").check();
  await page.getByTestId("reg-form-email").fill("qarunner@contoh.id");
  await page.getByTestId("reg-form-phone").fill("+6281239999001");
  await page.getByTestId("reg-form-address").fill("Jl. Pengujian No. 7, Jakarta Selatan");
  await page.getByTestId("reg-form-blood-select").selectOption("A");
  await page.getByTestId("reg-form-emergency-name").fill("Ibu Test");
  await page.getByTestId("reg-form-emergency-relation").fill("Ibu");
  await page.getByTestId("reg-form-emergency-phone").fill("+6281299999002");
  await page.getByTestId("reg-form-jersey-M").click();
  for (let i = 0; i < 5; i++) {
    await page.getByTestId(`reg-med-${i}-tidak`).check();
  }
  await page.getByTestId("reg-form-waiver").check();
  await page.getByTestId("reg-form-submit").click();

  await expect(page.getByTestId("pay-modal")).toBeVisible();
  await page.getByTestId("pay-confirm").click();
  await page.waitForURL(/\/register\/success\//);

  const bib = await page.getByTestId("success-bib").innerText();
  await expect(page.getByTestId("success-name")).toHaveText("QA Runner Test");
  await expect(page.getByTestId("success-qr")).toBeVisible();
  return bib;
}

test("Test 1: responsive layout, anti-slop gate, and navigation", async ({ page }) => {
  // Desktop viewport
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.getByTestId("hero-title")).toBeVisible();
  await noHorizontalOverflow(page);
  await noEmDashInDom(page);

  // Nav to FAQ and Register via public links.
  await page.getByTestId("nav-faq").click();
  await page.waitForURL(/\/faq/);
  await expect(page.getByRole("heading", { name: /Pertanyaan yang Sering Diajukan/i })).toBeVisible();
  await noEmDashInDom(page);

  await page.getByTestId("nav-register-cta").click();
  await page.waitForURL(/\/register/);
  await expect(page.getByTestId("reg-cat-card-5K")).toBeVisible();

  // Mobile viewport: no horizontal overflow on landing.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await noHorizontalOverflow(page);
  await noEmDashInDom(page);
});

test("Test 2: end-to-end runner registration with payment", async ({ page }) => {
  const bib = await registerRunner10K(page);
  expect(bib).toMatch(/^10K-\d{4}$/);
});

test("Test 3: admin dashboard, participant edit, and racepack toggle", async ({ page }) => {
  // Register a fresh runner in this session so dashboard reflects it.
  const bib = await registerRunner10K(page);

  // Log in as Super Admin.
  await page.goto("/ordal/login");
  await page.getByTestId("admin-login-demo-superadmin").click();
  await page.getByTestId("admin-login-submit").click();
  await page.waitForURL(/\/ordal\/dashboard/);

  const totalText = await page.getByTestId("dashboard-total").innerText();
  const total = parseInt(totalText, 10);
  expect(total).toBeGreaterThanOrEqual(29);

  // Find and edit the runner's jersey size.
  await page.getByTestId("admin-nav-participants").click();
  await page.waitForURL(/\/ordal\/participants/);
  await page.getByTestId("participants-search").fill("QA Runner Test");
  await expect(page.getByTestId(`participant-row-${bib}`)).toBeVisible();
  await page.getByTestId(`participant-edit-${bib}`).click();
  await expect(page.getByTestId("edit-modal")).toBeVisible();
  await page.getByTestId("edit-form-jersey-L").click();
  await page.getByTestId("edit-form-submit").click();
  await expect(page.getByTestId("edit-modal")).toHaveCount(0);

  // Toggle race pack to collected.
  await page.getByTestId("admin-nav-racepack").click();
  await page.waitForURL(/\/ordal\/racepack/);
  await page.getByTestId("racepack-search").fill(bib);
  await expect(page.getByTestId(`racepack-status-${bib}`)).toContainText("Belum Diambil");
  await page.getByTestId(`racepack-toggle-${bib}`).click();
  await expect(page.getByTestId(`racepack-status-${bib}`)).toContainText("Sudah Diambil");
});

test("Test 4: RBAC enforcement for limited staff user", async ({ page }) => {
  // Super Admin creates a racepack-only staff account.
  await page.goto("/ordal/login");
  await page.getByTestId("admin-login-demo-superadmin").click();
  await page.getByTestId("admin-login-submit").click();
  await page.waitForURL(/\/ordal\/dashboard/);

  await page.getByTestId("admin-nav-users").click();
  await page.waitForURL(/\/ordal\/users/);
  await page.getByTestId("users-new").click();
  await page.getByTestId("user-form-username").fill("staffrace");
  await page.getByTestId("user-form-name").fill("Staff Race");
  await page.getByTestId("user-form-password").fill("staffrace123");
  await page.getByTestId("user-form-role").selectOption("staff");
  await page.getByTestId("user-perm-racepack").check();
  await page.getByTestId("user-form-submit").click();
  await expect(page.getByTestId("user-row-staffrace")).toBeVisible();

  // Log out and log in as the new staff user.
  await page.getByTestId("admin-logout").click();
  await page.waitForURL(/\/ordal\/login/);
  await page.getByTestId("admin-login-username").fill("staffrace");
  await page.getByTestId("admin-login-password").fill("staffrace123");
  await page.getByTestId("admin-login-submit").click();
  await page.waitForURL(/\/ordal\/dashboard/);

  // Dashboard is blocked for staff (no dashboard permission).
  await expect(page.getByTestId("restricted-state")).toBeVisible();

  // Unauthorized nav links are hidden.
  await expect(page.getByTestId("admin-nav-users")).toHaveCount(0);
  await expect(page.getByTestId("admin-nav-participants")).toHaveCount(0);
  await expect(page.getByTestId("admin-nav-racepack")).toBeVisible();

  // racepack page is allowed.
  await page.getByTestId("admin-nav-racepack").click();
  await page.waitForURL(/\/ordal\/racepack/);
  await expect(page.getByTestId("racepack-search")).toBeVisible();

  // users and participants are blocked by RBAC.
  await page.goto("/ordal/users");
  await expect(page.getByTestId("restricted-state")).toBeVisible();

  await page.goto("/ordal/participants");
  await expect(page.getByTestId("restricted-state")).toBeVisible();
});
