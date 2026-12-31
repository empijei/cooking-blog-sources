export interface TaxonomyTerm {
  label: string;
  slug: string;
}

export interface Recipe {
  slug: string;
  title: string;
  date: string;
  hidden: boolean;
  image?: string;
  thumbnail?: string;
  imageCredit?: string;
  yield?: string;
  prepTime?: string;
  cookTime?: string;
  waitTime?: string;
  category?: string;
  categorySlug?: string;
  cuisine?: string;
  cuisineSlug?: string;
  tags: TaxonomyTerm[];
  components: string[];
  tools: string[];
  ingredients: string[];
  directions: string[];
  bodyHtml: string;
}

export interface SiteMeta {
  title: string;
  author: string;
  description: string;
  homeIntroHtml: string;
}

export interface BlogData {
  site: SiteMeta;
  recipes: Recipe[];
}

export type TaxonomyKind = 'category' | 'tags' | 'cuisine';

export type Route =
  | { kind: 'home' }
  | { kind: 'recipe'; slug: string }
  | { kind: 'taxonomy-index'; taxonomy: TaxonomyKind }
  | { kind: 'taxonomy-term'; taxonomy: TaxonomyKind; slug: string }
  | { kind: 'not-found' };
