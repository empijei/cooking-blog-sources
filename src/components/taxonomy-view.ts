import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import type { Recipe, TaxonomyKind } from '../types.js';
import {
  collectTaxonomyTerms,
  filterRecipesByTaxonomy,
  taxonomySingular,
  taxonomyTitle,
} from '../router.js';
import { sharedStyles } from '../styles/shared.js';
import './recipe-card.js';

@customElement('taxonomy-view')
export class TaxonomyView extends LitElement {
  @property({ type: Array })
  recipes: Recipe[] = [];

  @property({ type: String })
  taxonomy: TaxonomyKind = 'category';

  @property({ type: String })
  slug?: string;

  static styles = [
    sharedStyles,
    css`
      :host {
        display: block;
      }

      .page {
        padding: 2rem 1.25rem 3rem;
      }

      .back-link {
        display: inline-block;
        margin-bottom: 0.75rem;
        font-size: 0.95rem;
      }

      h1 {
        margin: 0 0 1.5rem;
        font-size: 2rem;
        color: var(--color-brown-dark);
      }

      .pill-list {
        display: flex;
        flex-wrap: wrap;
        gap: 0.75rem;
        padding: 0;
        margin: 0;
        list-style: none;
      }

      .pill {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.55rem 0.95rem;
        border: 1px solid var(--color-border);
        border-radius: 999px;
        background: #ffffff;
        color: var(--color-brown);
        font-weight: 600;
        text-decoration: none;
        transition: background-color 0.15s ease, border-color 0.15s ease;
      }

      .pill:hover {
        background: var(--color-brown-soft);
        border-color: var(--color-brown);
        color: var(--color-brown-dark);
      }

      .count {
        font-size: 0.85rem;
        font-weight: 500;
        color: var(--color-muted);
      }

      .empty {
        color: var(--color-muted);
      }
    `,
  ];

  render() {
    const terms = collectTaxonomyTerms(this.recipes, this.taxonomy);

    if (!this.slug) {
      return html`
        <section class="container page">
          <h1>${taxonomyTitle(this.taxonomy)}</h1>
          ${terms.length > 0
            ? html`
                <ul class="pill-list">
                  ${terms.map(
                    (term) => html`
                      <li>
                        <a
                          class="pill"
                          href="#/${this.taxonomy}/${encodeURIComponent(term.slug)}"
                        >
                          <span>${term.label}</span>
                          <span class="count">${term.count}</span>
                        </a>
                      </li>
                    `,
                  )}
                </ul>
              `
            : html`<p class="empty">Nothing here yet.</p>`}
        </section>
      `;
    }

    const matchingTerm = terms.find((t) => t.slug === this.slug);
    const matchingRecipes = filterRecipesByTaxonomy(
      this.recipes,
      this.taxonomy,
      this.slug,
    );

    return html`
      <section class="container page">
        <a class="back-link" href="#/${this.taxonomy}">
          &larr; All ${taxonomyTitle(this.taxonomy).toLowerCase()}
        </a>
        <h1>
          ${taxonomySingular(this.taxonomy)}: ${matchingTerm?.label ?? this.slug}
        </h1>
        ${matchingRecipes.length > 0
          ? html`
              <div class="recipe-grid">
                ${matchingRecipes.map(
                  (recipe) => html`<recipe-card .recipe=${recipe}></recipe-card>`,
                )}
              </div>
            `
          : html`
              <p class="empty">
                No recipes found for &ldquo;${this.slug}&rdquo;.
              </p>
            `}
      </section>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'taxonomy-view': TaxonomyView;
  }
}
