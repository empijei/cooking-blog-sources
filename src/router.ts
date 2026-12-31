import type { Recipe, Route, TaxonomyKind, TaxonomyTerm } from './types.js';

export interface TaxonomyEntry extends TaxonomyTerm {
  count: number;
}

const TAXONOMIES = new Set<TaxonomyKind>(['category', 'tags', 'cuisine']);

export function parseHash(hash: string): Route {
  const cleaned = hash.replace(/^#/, '').replace(/^\/+/, '').replace(/\/+$/, '');
  if (!cleaned) {
    return { kind: 'home' };
  }

  const parts = cleaned.split('/').map((part) => {
    try {
      return decodeURIComponent(part);
    } catch {
      return part;
    }
  });

  if (parts[0] === 'recipes' && parts.length === 2 && parts[1]) {
    return { kind: 'recipe', slug: parts[1] };
  }

  if (TAXONOMIES.has(parts[0] as TaxonomyKind)) {
    const taxonomy = parts[0] as TaxonomyKind;
    if (parts.length === 1) {
      return { kind: 'taxonomy-index', taxonomy };
    }
    if (parts.length === 2 && parts[1]) {
      return { kind: 'taxonomy-term', taxonomy, slug: parts[1] };
    }
  }

  return { kind: 'not-found' };
}

export function taxonomyTitle(taxonomy: TaxonomyKind): string {
  switch (taxonomy) {
    case 'category':
      return 'Categories';
    case 'tags':
      return 'Tags';
    case 'cuisine':
      return 'Origins';
  }
}

export function taxonomySingular(taxonomy: TaxonomyKind): string {
  switch (taxonomy) {
    case 'category':
      return 'Category';
    case 'tags':
      return 'Tag';
    case 'cuisine':
      return 'Origin';
  }
}

export function collectTaxonomyTerms(
  recipes: Recipe[],
  taxonomy: TaxonomyKind,
): TaxonomyEntry[] {
  const map = new Map<string, TaxonomyEntry>();

  const add = (slug: string | undefined, label: string | undefined) => {
    if (!slug || !label) return;
    const existing = map.get(slug);
    if (existing) {
      existing.count += 1;
    } else {
      map.set(slug, { slug, label, count: 1 });
    }
  };

  for (const recipe of recipes) {
    if (recipe.hidden) continue;
    if (taxonomy === 'category') {
      add(recipe.categorySlug, recipe.category);
    } else if (taxonomy === 'cuisine') {
      add(recipe.cuisineSlug, recipe.cuisine);
    } else {
      for (const tag of recipe.tags) {
        add(tag.slug, tag.label);
      }
    }
  }

  return [...map.values()].sort((a, b) => a.label.localeCompare(b.label));
}

export function filterRecipesByTaxonomy(
  recipes: Recipe[],
  taxonomy: TaxonomyKind,
  slug: string,
): Recipe[] {
  return recipes.filter((recipe) => {
    if (recipe.hidden) return false;
    if (taxonomy === 'category') {
      return recipe.categorySlug === slug;
    }
    if (taxonomy === 'cuisine') {
      return recipe.cuisineSlug === slug;
    }
    return recipe.tags.some((t) => t.slug === slug);
  });
}

export function resolveComponentRecipes(
  allRecipes: Recipe[],
  componentTitles: string[],
): Recipe[] {
  const resolved: Recipe[] = [];
  for (const title of componentTitles) {
    const normalized = title.trim().toLowerCase();
    const match = allRecipes.find(
      (r) => r.title.trim().toLowerCase() === normalized,
    );
    if (match) {
      resolved.push(match);
    }
  }
  return resolved;
}
