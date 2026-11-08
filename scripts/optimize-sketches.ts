import { readFile, writeFile } from "node:fs/promises";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const sketches = [
  { file: "src/assets/hero/thought-bubble.svg", targetWidth: 704 },
  { file: "src/assets/hero/lamp.svg", targetWidth: 128 },
  { file: "src/assets/hero/coffee.svg", targetWidth: 128 },
  { file: "src/assets/shared/underline.svg", targetWidth: 800 },
  { file: "src/assets/aboutme/polaroids-section.svg", targetWidth: 1056 },
  { file: "src/assets/aboutme/left-arrow.svg", targetWidth: 432 },
  { file: "src/assets/services/right-arrow.svg", targetWidth: 416 },
  { file: "src/assets/contactme/emphasis-bright.svg", targetWidth: 192 },
  { file: "src/assets/contactme/vintage-phone.svg", targetWidth: 448 },
  { file: "src/assets/projects/assets-frame-right.svg", targetWidth: 304 },
] as const;

for (const { file, targetWidth } of sketches) {
  const path = join(root, file);
  const source = await readFile(path);
  const sourceWidth = Number(
    /<svg[^>]*\swidth="([0-9.]+)"/.exec(source.toString("utf8"))?.[1],
  );

  if (!Number.isFinite(sourceWidth) || sourceWidth <= 0) {
    throw new Error(`Cannot read the intrinsic width of ${file}`);
  }

  const density = (targetWidth / sourceWidth) * 72;
  const output = await sharp(source, { density })
    .webp({ quality: 82, alphaQuality: 90, effort: 6 })
    .toBuffer();

  const webp = path.replace(/\.svg$/, ".webp");
  await writeFile(webp, output);

  // eslint-disable-next-line no-console
  console.log(
    `${relative(root, file)} -> ${relative(root, webp)} ` +
      `(${Math.round(source.length / 1024)} KB -> ${Math.round(output.length / 1024)} KB)`,
  );
}
