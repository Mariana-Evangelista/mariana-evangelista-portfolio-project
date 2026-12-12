import { statSync } from "node:fs";
import { resolve } from "node:path";
import { test, expect } from "@playwright/test";
import { gotoPage } from "../../utils/navigation";
import projectsData from "../../../src/static-data/projects.json" with {
  type: "json",
};
import { projectsCopy } from "../../utils/copy";

type Locale = "en" | "pt-BR";

interface ProjectLinkRecord {
  type: string;
  url: string;
  label?: string;
}

interface ProjectMetric {
  label: string;
  score: number;
  description: string;
}

interface ProjectListItem {
  label?: string;
  text: string;
}

type ProjectCaseStudyBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; text: string }
  | { type: "metrics"; items: ProjectMetric[] }
  | { type: "list"; items: ProjectListItem[] };

interface ProjectCaseStudy {
  blocks: ProjectCaseStudyBlock[];
}

interface ProjectRecord {
  id: string;
  title: string;
  subtitle?: string;
  description: string[];
  caseStudy?: ProjectCaseStudy;
  image: string;
  imageAlt?: string;
  video?: string;
  videoPoster?: string;
  tags: string[];
  links: ProjectLinkRecord[];
}

const records = projectsData as unknown as Record<Locale, ProjectRecord[]>;

const hostOf = (url: string): string => new URL(url).hostname.replace(/^www\./, "");

const linkAction = (locale: Locale, type: string): string => {
  const normalized = type.trim().toLowerCase();

  if (normalized === "github") return projectsCopy[locale].repositoryLink;
  if (
    normalized === "website" ||
    normalized === "site" ||
    normalized === "demo"
  ) {
    return projectsCopy[locale].liveProjectLink;
  }

  return "";
};

const linkTextFor = (locale: Locale, link: ProjectLinkRecord): string => {
  const action = linkAction(locale, link.type);

  if (action) {
    return link.label ? `${action} (${link.label})` : action;
  }

  return link.label ?? hostOf(link.url);
};

const linkLabelFor = (
  locale: Locale,
  project: ProjectRecord,
  link: ProjectLinkRecord,
): string => `${linkTextFor(locale, link)} — ${project.title}`;

const rgbChannels = (value: string): [number, number, number] => {
  const match = value.match(/rgba?\(([^)]+)\)/);

  if (!match) throw new Error(`Unsupported color value: ${value}`);

  const [red, green, blue] = match[1].split(",").map(Number);

  return [red, green, blue];
};

const contrastRatio = (first: string, second: string): number => {
  const luminance = (value: string) => {
    const [red, green, blue] = rgbChannels(value).map((channel) => {
      const normalized = channel / 255;
      return normalized <= 0.03928
        ? normalized / 12.92
        : ((normalized + 0.055) / 1.055) ** 2.4;
    });

    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  };

  const light = luminance(first);
  const dark = luminance(second);

  return (Math.max(light, dark) + 0.05) / (Math.min(light, dark) + 0.05);
};

const caseStudyChars = (project: ProjectRecord): number =>
  [
    project.title,
    project.subtitle ?? "",
    ...project.description,
    ...(project.caseStudy?.blocks ?? []).flatMap((block) =>
      block.type === "metrics"
        ? block.items.flatMap((item) => [
            item.label,
            String(item.score),
            item.description,
          ])
        : block.type === "list"
          ? block.items.flatMap((item) => [item.label ?? "", item.text])
          : [block.text],
    ),
  ].join(" ").length;

const imageStem = (image: string): string =>
  (image.replace(/\\/g, "/").split("/").pop() ?? image).replace(/\.[^.]+$/, "");

test.describe("projects", () => {
  test.beforeEach(async ({ page }) => {
    await gotoPage(page);  });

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
      await expect(card).toHaveAttribute("id", project.id);
      await expect(
        card.getByRole("heading", { level: 3 }),
      ).toHaveText(project.title);

      const subtitle = card.locator("[data-project-subtitle]");

      if (project.subtitle) {
        await expect(subtitle).toHaveText(project.subtitle);
      } else {
        await expect(subtitle).toHaveCount(0);
      }

      await expect(card.locator("[data-project-description]")).toHaveText(
        project.description,
      );

      const image = card.locator("[data-project-image]");
      await expect(image).toHaveAttribute(
        "alt",
        project.imageAlt ?? project.title,
      );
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

  test("paints every chip gold with AAA contrast", async ({ page }) => {
    const chips = page.locator("[data-project-tag]");

    await expect(chips).not.toHaveCount(0);

    const count = await chips.count();

    for (let index = 0; index < count; index += 1) {
      const styles = await chips.nth(index).evaluate((element) => {
        const computed = getComputedStyle(element);

        return { background: computed.backgroundColor, color: computed.color };
      });

      expect(styles.background).toBe("rgb(204, 156, 51)");
      expect(styles.color).toBe("rgb(1, 21, 38)");
      expect(
        contrastRatio(styles.color, styles.background),
        `chip ${index + 1} contrast`,
      ).toBeGreaterThanOrEqual(7);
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
        const linkText = linkTextFor("en", link);

        await expect(anchor).toHaveAttribute(
          "aria-label",
          linkLabelFor("en", project, link),
        );
        await expect(anchor).toContainText(linkText);
        await expect(
          anchor.locator(`[data-link-icon="${link.type}"] svg`),
          `link ${index + 1} of "${project.id}" should render its icon`,
        ).toHaveCount(1);
      }
    }
  });

  test("localizes the project link actions", async ({ page }) => {
    await gotoPage(page, "/pt-br/");

    for (const project of records["pt-BR"]) {
      const card = page.locator(`[data-project-id="${project.id}"]`);
      const links = card.locator("a[data-project-link]");

      await expect(links).toHaveCount(project.links.length);

      for (const [index, link] of project.links.entries()) {
        const anchor = links.nth(index);
        const linkText = linkTextFor("pt-BR", link);

        await expect(anchor).toHaveAttribute(
          "aria-label",
          linkLabelFor("pt-BR", project, link),
        );
        await expect(anchor).toContainText(linkText);
      }
    }
  });

  test("renders project content in the selected locale", async ({ page }) => {
    await gotoPage(page, "/pt-br/");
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

      const subtitle = card.locator("[data-project-subtitle]");

      if (project.subtitle) {
        await expect(subtitle).toHaveText(project.subtitle);
      } else {
        await expect(subtitle).toHaveCount(0);
      }

      await expect(card.locator("[data-project-description]")).toHaveText(
        project.description,
      );
      await expect(card.locator("[data-project-image]")).toHaveAttribute(
        "alt",
        project.imageAlt ?? project.title,
      );
      await expect(
        card.locator("[data-project-tag]"),
        `tags of "${enProject.id}" should switch locale`,
      ).toHaveText(project.tags);
    }
  });

  test("renders the case study only for projects that declare one", async ({
    page,
  }) => {
    for (const project of records.en) {
      const details = page.locator(
        `[data-project-id="${project.id}"] [data-project-case-study]`,
      );

      await expect(details).toHaveCount(project.caseStudy ? 1 : 0);
    }
  });

  test("renders the full case study inline after the links", async ({
    page,
  }) => {
    const project = records.en.find((entry) => entry.caseStudy);
    const caseStudy = project?.caseStudy;

    if (!project || !caseStudy) {
      test.skip(true, "No project declares a case study.");
      return;
    }

    const card = page.locator(`[data-project-id="${project.id}"]`);

    await expect(card.locator("[data-project-case-study] summary")).toHaveCount(
      0,
    );

    const order = await card.evaluate((element) => {
      const nodes = Array.from(element.querySelectorAll("*"));
      const positions = (selector: string) =>
        nodes.flatMap((node, index) => (node.matches(selector) ? [index] : []));

      return {
        title: positions("h3")[0] ?? -1,
        subtitle: positions("[data-project-subtitle]")[0] ?? -1,
        tags: positions("[data-project-tag]")[0] ?? -1,
        descriptions: positions("[data-project-description]"),
        link: positions("[data-project-link]")[0] ?? -1,
        caseStudy: positions("[data-project-case-study]")[0] ?? -1,
      };
    });

    expect(order.title).toBeGreaterThanOrEqual(0);

    if (project.subtitle) {
      expect(
        order.subtitle,
        "subtitle should follow the title",
      ).toBeGreaterThan(order.title);
      expect(order.tags, "tags should follow the subtitle").toBeGreaterThan(
        order.subtitle,
      );
    }

    expect(order.descriptions).toHaveLength(project.description.length);
    expect(
      Math.min(...order.descriptions),
      "descriptions should follow the tags",
    ).toBeGreaterThan(order.tags);
    expect(
      Math.max(...order.descriptions),
      "descriptions should come before the links",
    ).toBeLessThan(order.link);
    expect(order.link, "links should come before the case study").toBeLessThan(
      order.caseStudy,
    );

    const headings = caseStudy.blocks.flatMap((block) =>
      block.type === "heading" ? [block.text] : [],
    );
    const paragraphs = caseStudy.blocks.flatMap((block) =>
      block.type === "paragraph" ? [block.text] : [],
    );
    const metrics = caseStudy.blocks.flatMap((block) =>
      block.type === "metrics" ? block.items : [],
    );

    await expect(card.locator("[data-project-case-study]")).toBeVisible();
    await expect(
      card.locator("[data-project-case-study-heading]"),
    ).toHaveText(headings);
    await expect(
      card.locator("[data-project-case-study-paragraph]"),
    ).toHaveText(paragraphs);

    const metricItems = card.locator("[data-project-metric]");

    await expect(metricItems).toHaveCount(metrics.length);

    for (const [index, metric] of metrics.entries()) {
      const item = metricItems.nth(index);

      await expect(item.locator("[data-metric-label]")).toHaveText(
        metric.label,
      );
      await expect(item.locator("[data-metric-score]")).toHaveText(
        String(metric.score),
      );
      await expect(item.locator("[data-metric-description]")).toHaveText(
        metric.description,
      );
    }
  });

  test("renders the case study in the selected locale", async ({ page }) => {
    await gotoPage(page, "/pt-br/");

    const project = records["pt-BR"].find((entry) => entry.caseStudy);
    const caseStudy = project?.caseStudy;

    if (!project || !caseStudy) {
      test.skip(true, "No project declares a case study.");
      return;
    }

    const metrics = caseStudy.blocks.flatMap((block) =>
      block.type === "metrics" ? block.items : [],
    );
    const card = page.locator(`[data-project-id="${project.id}"]`);

    await expect(card.getByRole("heading", { level: 3 })).toHaveText(
      project.title,
    );
    await expect(card.locator("[data-project-description]")).toHaveText(
      project.description,
    );
    await expect(
      card.locator("[data-project-case-study-heading]").first(),
    ).toHaveText(
      caseStudy.blocks.find((block) => block.type === "heading")?.text ?? "",
    );
    await expect(card.locator("[data-project-metric]")).toHaveCount(
      metrics.length,
    );
  });

  test("renders the Quimera case study with its section lists", async ({
    page,
  }) => {
    const project = records.en.find((entry) => entry.id === "quimera");
    const caseStudy = project?.caseStudy;

    if (!project || !caseStudy) {
      test.skip(true, "Quimera has no case study.");
      return;
    }

    const card = page.locator(`[data-project-id="${project.id}"]`);
    const headings = caseStudy.blocks.flatMap((block) =>
      block.type === "heading" ? [block.text] : [],
    );
    const listItems = caseStudy.blocks.flatMap((block) =>
      block.type === "list" ? block.items : [],
    );
    const renderedItems = card.locator("[data-project-list-item]");

    await expect(card.locator("[data-project-subtitle]")).toHaveText(
      project.subtitle ?? "",
    );
    await expect(
      card.locator("[data-project-case-study-heading]"),
    ).toHaveText(headings);
    await expect(renderedItems).toHaveCount(listItems.length);

    for (const [index, item] of listItems.entries()) {
      const rendered = renderedItems.nth(index);

      if (item.label) {
        await expect(rendered.locator("[data-list-label]")).toHaveText(
          item.label,
        );
      } else {
        await expect(rendered.locator("[data-list-label]")).toHaveCount(0);
      }

      await expect(rendered.locator("[data-list-text]")).toHaveText(item.text);
    }

    await gotoPage(page, "/pt-br/");

    await expect(card.locator("[data-project-subtitle]")).toHaveText(
      records["pt-BR"].find((entry) => entry.id === project.id)?.subtitle ?? "",
    );
  });

  test("keeps the English and Portuguese case studies close in length", () => {
    for (const project of records.en) {
      if (!project.caseStudy) continue;

      const ptProject = records["pt-BR"].find(
        (entry) => entry.id === project.id,
      );

      if (!ptProject?.caseStudy) {
        throw new Error(`missing pt-BR case study for ${project.id}`);
      }

      const ratio = caseStudyChars(project) / caseStudyChars(ptProject);

      expect(
        ratio,
        `${project.id} EN/PT character ratio`,
      ).toBeGreaterThanOrEqual(0.95);
      expect(
        ratio,
        `${project.id} EN/PT character ratio`,
      ).toBeLessThanOrEqual(1.05);
    }
  });

  test("keeps the card column centred and readable at every breakpoint", async ({
    page,
  }) => {
    for (const width of [375, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await gotoPage(page);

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

  test("renders a video block only for projects that declare one", async ({
    page,
  }) => {
    for (const project of records.en) {
      const block = page.locator(
        `[data-project-id="${project.id}"] [data-project-video]`,
      );

      await expect(block).toHaveCount(project.video ? 1 : 0);
    }
  });

  test("loads the project video only after the play action", async ({
    page,
  }, testInfo) => {
    const project = records.en.find((entry) => entry.video);
    const video = project?.video;

    if (!project || !video) {
      test.skip(true, "No project declares a video.");
      return;
    }

    const videoRequests: string[] = [];

    page.on("request", (request) => {
      if (/\.(mp4|webm)(\?.*)?$/i.test(request.url())) {
        videoRequests.push(request.url());
      }
    });

    await gotoPage(page);
    await page.waitForLoadState("networkidle");

    const card = page.locator(`[data-project-id="${project.id}"]`);
    const player = card.locator("[data-project-video-player]");
    const trigger = card.locator("[data-project-video-play]");

    await expect(player).toBeHidden();
    await expect(trigger).toBeVisible();
    await expect(trigger).toHaveAttribute(
      "data-video-src",
      new RegExp(imageStem(video)),
    );
    await expect(trigger).toHaveAttribute(
      "aria-label",
      new RegExp(projectsCopy.en.watchVideo, "i"),
    );

    if (project.videoPoster) {
      const poster = card.locator("[data-project-video] img");

      await expect(poster).toHaveCount(1);
      await expect(poster).toHaveAttribute("alt", "");
      await expect(poster).toHaveAttribute(
        "src",
        new RegExp(imageStem(project.videoPoster)),
      );
    }

    expect(videoRequests).toHaveLength(0);

    await trigger.click();

    await expect(player).toBeVisible();
    await expect(player).toHaveAttribute("preload", "auto");
    await expect(player).toHaveAttribute("controls", "");
    await expect
      .poll(
        () =>
          player.evaluate((element) => {
            if (!(element instanceof HTMLVideoElement)) return "";

            return (
              element.currentSrc ||
              element.querySelector("source")?.src ||
              ""
            );
          }),
        { timeout: 5000 },
      )
      .toContain(imageStem(video));

    if (testInfo.project.name !== "tablet") {
      await expect
        .poll(() => videoRequests.length, { timeout: 5000 })
        .toBeGreaterThan(0);
    }
  });

  test("keeps local project videos within the performance budget", () => {
    for (const project of records.en) {
      if (!project.video || /^https?:\/\//i.test(project.video)) continue;

      expect(project.video, `${project.id} video format`).toMatch(
        /\.(mp4|webm)$/i,
      );

      const size = statSync(resolve(process.cwd(), project.video)).size;

      expect(size, `${project.id} video size`).toBeLessThanOrEqual(
        5 * 1024 * 1024,
      );

      if (project.videoPoster) {
        expect(project.videoPoster, `${project.id} poster format`).toMatch(
          /\.(webp|png|jpe?g)$/i,
        );

        const posterSize = statSync(
          resolve(process.cwd(), project.videoPoster),
        ).size;

        expect(
          posterSize,
          `${project.id} video poster size`,
        ).toBeLessThanOrEqual(200 * 1024);
      }
    }
  });
});
