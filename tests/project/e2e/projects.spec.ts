import { test, expect } from "@playwright/test";
import projectsData from "../../../src/static-data/projects.json" with {
  type: "json",
};
import { projectsCopy } from "../../utils/copy";

/**
 * Projects contract (task 7.1).
 *
 * Expected project titles, descriptions, tags and links come from the same
 * `projects.json` the section imports, and the heading comes from
 * `page-spec.json`. Nothing is repeated as a literal, so editing the data file
 * or the spec updates these assertions automatically.
 */

type Locale = "en" | "pt-BR";

interface ProjectLinkRecord {
  type: string;
  url: string;
}

interface ProjectRecord {
  id: string;
  title: string;
  description: string;
  image: string;
  tags: string[];
  links: ProjectLinkRecord[];
}

const records = projectsData as unknown as Record<Locale, ProjectRecord[]>;

const hostOf = (url: string): string => new URL(url).hostname.replace(/^www\./, "");

const imageStem = (image: string): string =>
  (image.replace(/\\/g, "/").split("/").pop() ?? image).replace(/\.[^.]+$/, "");

test.describe("projects", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
  });

  test("renders one card per project from the data file", async ({ page }) => {
    await expect(
      page.getByRole("heading", {
        level: 2,
        name: projectsCopy.en.heading,
      }),
    ).toBeVisible();

    const cards = page.locator("[data-project-id]");
    await expect(cards).toHaveCount(records.en.length);

    for (const project of records.en) {
      const card = page.locator(`[data-project-id="${project.id}"]`);

      await expect(card).toHaveCount(1);
      await expect(
        card.getByRole("heading", { level: 3 }),
      ).toHaveText(project.title);
      await expect(card.locator("p")).toHaveText(project.description);

      const image = card.locator("img");
      await expect(image).toHaveAttribute("alt", project.title);
      await expect(image).toHaveAttribute(
        "src",
        new RegExp(imageStem(project.image)),
      );
    }
  });

  test("prints every tag as a technology chip", async ({ page }) => {
    for (const project of records.en) {
      const tags = page.locator(
        `[data-project-id="${project.id}"] [data-project-tag]`,
      );

      await expect(tags).toHaveCount(project.tags.length);
      await expect(tags).toHaveText(project.tags);
    }
  });

  test("renders one icon and one destination per link", async ({ page }) => {
    for (const project of records.en) {
      const card = page.locator(`[data-project-id="${project.id}"]`);
      const links = card.locator("a[data-project-link]");

      await expect(links).toHaveCount(project.links.length);

      for (const [index, link] of project.links.entries()) {
        const anchor = links.nth(index);

        await expect(anchor).toHaveAttribute("href", link.url);
        await expect(anchor).toHaveAttribute("data-project-link", link.type);
        await expect(anchor).toHaveAttribute(
          "aria-label",
          `${link.type}: ${hostOf(link.url)}`,
        );
        await expect(anchor).toContainText(hostOf(link.url));
        await expect(
          anchor.locator(`[data-link-icon="${link.type}"] svg`),
          `link ${index + 1} of "${project.id}" should render its icon`,
        ).toHaveCount(1);
      }
    }
  });

  test("swaps project content when the language toggles", async ({ page }) => {
    await page.locator("#language-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");

    await expect(page.locator("#projects-title")).toHaveText(
      projectsCopy["pt-BR"].heading,
    );

    const ptProjects = records["pt-BR"];

    for (const [index, project] of ptProjects.entries()) {
      const enProject = records.en[index];
      const card = page.locator(`[data-project-id="${project.id}"]`);

      await expect(card.getByRole("heading", { level: 3 })).toHaveText(
        project.title,
      );
      await expect(card.locator("p")).toHaveText(project.description);
      await expect(card.locator("img")).toHaveAttribute("alt", project.title);
      await expect(
        card.locator("[data-project-tag]"),
        `tags of "${enProject.id}" should switch locale`,
      ).toHaveText(project.tags);
    }
  });

  test("keeps the card column centred and readable at every breakpoint", async ({
    page,
  }) => {
    for (const width of [375, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      await page.evaluate(() => document.fonts.ready);

      const list = page.locator("[data-projects-list]");
      const box = await list.boundingBox();

      if (!box) throw new Error("Expected the project list to have a box.");

      expect(box.x, `${width}px`).toBeGreaterThanOrEqual(16);
      expect(box.x + box.width, `${width}px`).toBeLessThanOrEqual(width - 16);

      if (width >= 1440) {
        expect(box.width, `${width}px`).toBeCloseTo(1120, 0);
        expect(box.x, `${width}px`).toBeCloseTo(160, 0);
      }
    }
  });
});
