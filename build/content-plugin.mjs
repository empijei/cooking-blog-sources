import fs from 'node:fs';
import path from 'node:path';
import { Marked } from 'marked';
import sharp from 'sharp';
import YAML from 'yaml';

const VIRTUAL_ID = 'virtual:blog-data';
const RESOLVED_VIRTUAL_ID = '\0' + VIRTUAL_ID;

const CONTENT_DIR = path.resolve('content');
const RECIPES_DIR = path.join(CONTENT_DIR, 'recipes');
const HOME_INDEX_PATH = path.join(CONTENT_DIR, '_index.md');
const HTML_SHELL_PATH = path.resolve('index.html');
const NAV_TILE_PATH = path.resolve('assets/tile.jpg');
const FAVICON_SVG_PATH = path.resolve('assets/favicon.svg');
const DIST_DIR = path.resolve('dist');

const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);
const OPTIMIZABLE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

function toWebpFilename(filename, suffix = '') {
  const ext = path.extname(filename);
  const stem = filename.slice(0, filename.length - ext.length);
  return `${stem}${suffix}.webp`;
}

function isOptimizableImage(filename) {
  return OPTIMIZABLE_EXTENSIONS.has(path.extname(filename).toLowerCase());
}

const SITE_META = {
  title: '(C|B)ook',
  author: 'Roberto Clapis',
  description: 'Recipes for who cooks, not for who writes them.',
};

function slugify(value) {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function humanize(value) {
  const trimmed = value.trim();
  if (!trimmed) return '';
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

function normalizeOptionalString(value) {
  if (value === null || value === undefined) return undefined;
  if (typeof value === 'number') {
    return value === 0 ? undefined : String(value);
  }
  const str = String(value).trim();
  if (!str || str === '0') return undefined;
  return str;
}

function parseFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    return { data: {}, body: raw };
  }
  const data = YAML.parse(match[1]) ?? {};
  const body = match[2] ?? '';
  return { data, body };
}

function createMarkedForRecipe(slug) {
  const marked = new Marked();
  marked.use({
    renderer: {
      link({ href, title, tokens }) {
        const text = this.parser.parseInline(tokens);
        const safeHref = href ?? '';
        const titleAttr = title ? ` title="${title.replace(/"/g, '&quot;')}"` : '';

        if (safeHref.startsWith('../')) {
          const target = safeHref.replace(/^\.\.\//, '').replace(/\/+$/, '');
          return `<a href="#/recipes/${target}"${titleAttr}>${text}</a>`;
        }

        if (/^https?:\/\//i.test(safeHref)) {
          return `<a href="${safeHref}"${titleAttr} target="_blank" rel="noopener noreferrer">${text}</a>`;
        }

        return `<a href="${safeHref}"${titleAttr}>${text}</a>`;
      },
      image({ href, title, text }) {
        const safeHref = href ?? '';
        const isAbsolute = /^(https?:\/\/|\/|data:)/i.test(safeHref);
        const cleanHref = safeHref.replace(/^\.\//, '');
        const outputName = !isAbsolute && isOptimizableImage(cleanHref)
          ? toWebpFilename(cleanHref)
          : cleanHref;
        const src = isAbsolute ? safeHref : `recipes/${slug}/${outputName}`;
        const altAttr = ` alt="${(text ?? '').replace(/"/g, '&quot;')}"`;
        const titleAttr = title ? ` title="${title.replace(/"/g, '&quot;')}"` : '';
        return `<img src="${src}"${altAttr}${titleAttr} loading="lazy" decoding="async">`;
      },
    },
  });
  return marked;
}

function normalizeTags(rawTags) {
  if (!rawTags) return [];
  const arr = Array.isArray(rawTags) ? rawTags : [rawTags];
  const seen = new Map();
  for (const item of arr) {
    if (typeof item !== 'string') continue;
    const trimmed = item.trim();
    if (!trimmed) continue;
    const slug = slugify(trimmed);
    if (!slug || seen.has(slug)) continue;
    seen.set(slug, { label: humanize(trimmed), slug });
  }
  return [...seen.values()].sort((a, b) => a.label.localeCompare(b.label));
}

function normalizeStringList(value, marked) {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => String(item ?? '').trim())
    .filter(Boolean)
    .map((item) => marked.parseInline(item));
}

function loadBlogData() {
  const homeRaw = fs.existsSync(HOME_INDEX_PATH)
    ? fs.readFileSync(HOME_INDEX_PATH, 'utf8')
    : '';
  const { body: homeBody } = parseFrontmatter(homeRaw);
  const homeMarked = new Marked();
  const homeIntroHtml = homeMarked.parse(homeBody.trim());

  const entries = fs.readdirSync(RECIPES_DIR, { withFileTypes: true });
  const recipes = [];
  const assetCopies = [];
  const imageJobs = [];

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const slug = entry.name;
    const dir = path.join(RECIPES_DIR, slug);
    const mdPath = path.join(dir, 'index.md');
    if (!fs.existsSync(mdPath)) continue;

    const files = fs.readdirSync(dir, { withFileTypes: true })
      .filter((f) => f.isFile())
      .map((f) => f.name);

    const raw = fs.readFileSync(mdPath, 'utf8');
    const { data: meta, body } = parseFrontmatter(raw);
    const marked = createMarkedForRecipe(slug);

    const metaImage = typeof meta.image === 'string' ? meta.image.trim() : '';
    const fallbackImage = files.find((f) =>
      IMAGE_EXTENSIONS.has(path.extname(f).toLowerCase()),
    );
    const imageFile = metaImage || fallbackImage || '';

    for (const file of files) {
      if (file.toLowerCase().endsWith('.md')) continue;
      const from = path.join(dir, file);
      if (isOptimizableImage(file)) {
        imageJobs.push({
          kind: 'full',
          from,
          to: path.join(DIST_DIR, 'recipes', slug, toWebpFilename(file)),
        });
        if (file === imageFile) {
          imageJobs.push({
            kind: 'thumb',
            from,
            to: path.join(DIST_DIR, 'recipes', slug, toWebpFilename(file, '.thumb')),
          });
        }
      } else {
        assetCopies.push({
          from,
          to: path.join(DIST_DIR, 'recipes', slug, file),
        });
      }
    }

    const rawDate = meta.date;
    const date = rawDate instanceof Date
      ? rawDate.toISOString()
      : typeof rawDate === 'string'
        ? rawDate.trim()
        : '';

    const rawCategory = typeof meta.category === 'string' ? meta.category.trim() : '';
    const rawCuisine = typeof meta.cuisine === 'string' ? meta.cuisine.trim() : '';

    const components = Array.isArray(meta.components)
      ? meta.components.map((c) => String(c ?? '').trim()).filter(Boolean)
      : [];

    const trimmedBody = body.trim();

    const optimizableCover = Boolean(imageFile) && isOptimizableImage(imageFile);
    const imagePath = imageFile
      ? `recipes/${slug}/${optimizableCover ? toWebpFilename(imageFile) : imageFile}`
      : undefined;
    const thumbnailPath = imageFile
      ? `recipes/${slug}/${optimizableCover ? toWebpFilename(imageFile, '.thumb') : imageFile}`
      : undefined;

    recipes.push({
      slug,
      title: typeof meta.title === 'string' ? meta.title.trim() : slug,
      date,
      hidden: Boolean(meta.hidden),
      image: imagePath,
      thumbnail: thumbnailPath,
      imageCredit:
        typeof meta.imagecredit === 'string' && meta.imagecredit.trim()
          ? meta.imagecredit.trim()
          : undefined,
      yield: normalizeOptionalString(meta.yield),
      prepTime: normalizeOptionalString(meta.prepTime),
      cookTime: normalizeOptionalString(meta.cookTime),
      waitTime: normalizeOptionalString(meta.waitTime),
      category: rawCategory ? humanize(rawCategory) : undefined,
      categorySlug: rawCategory ? slugify(rawCategory) : undefined,
      cuisine: rawCuisine ? humanize(rawCuisine) : undefined,
      cuisineSlug: rawCuisine ? slugify(rawCuisine) : undefined,
      tags: normalizeTags(meta.tags),
      components,
      tools: normalizeStringList(meta.tools, marked),
      ingredients: normalizeStringList(meta.ingredients, marked),
      directions: normalizeStringList(meta.directions, marked),
      bodyHtml: trimmedBody ? marked.parse(trimmedBody) : '',
    });
  }

  recipes.sort((a, b) => a.title.localeCompare(b.title));

  return {
    data: {
      site: {
        ...SITE_META,
        homeIntroHtml,
      },
      recipes,
    },
    assetCopies,
    imageJobs,
  };
}

export function contentPlugin() {
  let latestAssetCopies = [];
  let latestImageJobs = [];

  return {
    name: 'cooking-blog-content',

    buildStart() {
      if (fs.existsSync(HTML_SHELL_PATH)) {
        this.addWatchFile(HTML_SHELL_PATH);
      }
      if (fs.existsSync(HOME_INDEX_PATH)) {
        this.addWatchFile(HOME_INDEX_PATH);
      }
      if (fs.existsSync(NAV_TILE_PATH)) {
        this.addWatchFile(NAV_TILE_PATH);
      }
      if (fs.existsSync(FAVICON_SVG_PATH)) {
        this.addWatchFile(FAVICON_SVG_PATH);
      }
      if (fs.existsSync(RECIPES_DIR)) {
        for (const entry of fs.readdirSync(RECIPES_DIR, { withFileTypes: true })) {
          if (!entry.isDirectory()) continue;
          const dir = path.join(RECIPES_DIR, entry.name);
          for (const file of fs.readdirSync(dir, { withFileTypes: true })) {
            if (file.isFile()) {
              this.addWatchFile(path.join(dir, file.name));
            }
          }
        }
      }
    },

    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_VIRTUAL_ID;
      return null;
    },

    load(id) {
      if (id !== RESOLVED_VIRTUAL_ID) return null;
      const { data, assetCopies, imageJobs } = loadBlogData();
      latestAssetCopies = assetCopies;
      latestImageJobs = imageJobs;
      return `export const blogData = ${JSON.stringify(data)};\nexport default blogData;\n`;
    },

    async writeBundle() {
      const isWatch = Boolean(process.env.ROLLUP_WATCH);
      const distRecipesDir = path.join(DIST_DIR, 'recipes');
      if (!isWatch) {
        fs.rmSync(distRecipesDir, { recursive: true, force: true });
      }

      fs.mkdirSync(DIST_DIR, { recursive: true });
      fs.copyFileSync(HTML_SHELL_PATH, path.join(DIST_DIR, 'index.html'));
      fs.copyFileSync(HTML_SHELL_PATH, path.join(DIST_DIR, '404.html'));

      const navTileOut = path.join(DIST_DIR, 'assets', 'tile.webp');
      const skipNavTile =
        isWatch &&
        fs.existsSync(navTileOut) &&
        fs.existsSync(NAV_TILE_PATH) &&
        fs.statSync(navTileOut).mtimeMs >= fs.statSync(NAV_TILE_PATH).mtimeMs;
      if (fs.existsSync(NAV_TILE_PATH) && !skipNavTile) {
        fs.mkdirSync(path.dirname(navTileOut), { recursive: true });
        await sharp(NAV_TILE_PATH)
          .rotate()
          .resize({ width: 1600, height: 400, fit: 'cover', position: 'centre' })
          .webp({ quality: 80 })
          .toFile(navTileOut);
      }

      if (fs.existsSync(FAVICON_SVG_PATH)) {
        const assetsDir = path.join(DIST_DIR, 'assets');
        fs.mkdirSync(assetsDir, { recursive: true });
        const srcMtime = fs.statSync(FAVICON_SVG_PATH).mtimeMs;
        const svgOut = path.join(assetsDir, 'favicon.svg');
        if (!isWatch || !fs.existsSync(svgOut) || fs.statSync(svgOut).mtimeMs < srcMtime) {
          fs.copyFileSync(FAVICON_SVG_PATH, svgOut);
        }

        const pngTargets = [
          { name: 'favicon-32x32.png', size: 32 },
          { name: 'apple-touch-icon.png', size: 180 },
        ];
        await Promise.all(
          pngTargets.map(async ({ name, size }) => {
            const outPath = path.join(assetsDir, name);
            if (isWatch && fs.existsSync(outPath) && fs.statSync(outPath).mtimeMs >= srcMtime) {
              return;
            }
            await sharp(FAVICON_SVG_PATH)
              .resize(size, size)
              .png()
              .toFile(outPath);
          }),
        );
      }

      for (const { from, to } of latestAssetCopies) {
        fs.mkdirSync(path.dirname(to), { recursive: true });
        fs.copyFileSync(from, to);
      }

      await Promise.all(
        latestImageJobs.map(async ({ kind, from, to }) => {
          if (isWatch && fs.existsSync(to)) {
            const srcStat = fs.statSync(from);
            const dstStat = fs.statSync(to);
            if (dstStat.mtimeMs >= srcStat.mtimeMs) {
              return;
            }
          }

          fs.mkdirSync(path.dirname(to), { recursive: true });
          const pipeline = sharp(from).rotate();
          if (kind === 'thumb') {
            await pipeline
              .resize({ width: 640, height: 320, fit: 'cover', position: 'centre' })
              .webp({ quality: 78 })
              .toFile(to);
          } else {
            await pipeline
              .resize({ width: 1200, withoutEnlargement: true })
              .webp({ quality: 82 })
              .toFile(to);
          }
        }),
      );
    },
  };
}
