import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import type { Recipe } from '../types.js';
import { resolveComponentRecipes } from '../router.js';
import { sharedStyles } from '../styles/shared.js';
import './recipe-checklist.js';

@customElement('recipe-view')
export class RecipeView extends LitElement {
  @property({ type: Object })
  recipe!: Recipe;

  @property({ type: Array })
  allRecipes: Recipe[] = [];

  static styles = [
    sharedStyles,
    css`
      :host {
        display: block;
      }

      .page {
        padding: 1.5rem 1.25rem 2.5rem;
      }

      .hero {
        position: relative;
        margin-bottom: 1.5rem;
        background: #ece5df;
        border-radius: 4px;
      }

      .hero img {
        display: block;
        width: 100%;
        border-radius: 4px;
      }

      .credit-link {
        position: absolute;
        right: 0.75rem;
        bottom: 0.75rem;
        display: inline-flex;
        align-items: center;
        gap: 0.3rem;
        padding: 0.3rem 0.5rem;
        background: rgba(0, 0, 0, 0.55);
        color: #ffffff;
        border-radius: 4px;
        text-decoration: none;
        font-size: 0.8rem;
      }

      .credit-link:hover {
        background: rgba(0, 0, 0, 0.75);
        color: #ffffff;
      }

      h1.post-title {
        margin: 0.5rem 0 1.25rem;
        text-align: center;
        font-size: 2rem;
        line-height: 1.15;
      }

      .meta-bar {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
        gap: 0.75rem;
        margin: 1.25rem 0 1.75rem;
        padding: 0.9rem 1rem;
        background: var(--color-brown-soft);
        border-radius: 6px;
        text-align: center;
      }

      .meta-item {
        color: var(--color-brown);
        font-size: 0.95rem;
        font-weight: 700;
      }

      .columns {
        display: grid;
        grid-template-columns: 1fr;
        gap: 1.75rem;
        margin-top: 1.5rem;
      }

      @media (min-width: 48em) {
        .columns {
          grid-template-columns: 1fr 1fr;
          gap: 2.25rem;
        }
      }

      h2.section-heading {
        margin: 0 0 0.9rem;
        color: var(--color-brown);
        font-size: 1.05rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }

      .section-block + .section-block {
        margin-top: 1.75rem;
      }

      .notes {
        max-width: 44rem;
        margin: 2rem auto 0;
      }

      .notes h1,
      .notes h2,
      .notes h3,
      .notes h4 {
        color: var(--color-brown-dark);
        margin-top: 1.5rem;
        margin-bottom: 0.5rem;
      }

      .notes h1 {
        font-size: 1.45rem;
      }

      .notes h2 {
        font-size: 1.25rem;
      }

      .notes h3 {
        font-size: 1.1rem;
      }

      .notes p {
        margin: 0 0 1rem;
      }

      .notes ul,
      .notes ol {
        margin: 0 0 1rem;
        padding-left: 1.4rem;
      }

      .notes li {
        margin-bottom: 0.35rem;
      }

      .notes img {
        display: block;
        margin: 0.75rem 0;
        border-radius: 4px;
      }

      .components-banner {
        margin: 2.5rem 0 1.5rem;
        padding: 0.85rem 1rem;
        background: rgba(0, 0, 0, 0.08);
        border-radius: 4px;
        text-align: center;
        font-weight: 600;
      }

      .components-grid {
        display: grid;
        grid-template-columns: 1fr;
        gap: 2rem;
      }

      @media (min-width: 48em) {
        .components-grid.multi {
          grid-template-columns: 1fr 1fr;
        }
      }

      .component-card {
        border: 1px solid var(--color-border);
        border-radius: 6px;
        padding: 1.25rem;
      }

      .component-title {
        margin: 0 0 1rem;
        text-align: center;
        font-size: 1.25rem;
      }

      .component-title a {
        color: var(--color-brown);
        text-decoration: none;
      }

      .component-title a:hover {
        text-decoration: underline;
      }

      .component-image {
        position: relative;
        aspect-ratio: 2 / 1;
        overflow: hidden;
        border-radius: 4px;
        margin-bottom: 1.25rem;
        background: #ece5df;
      }

      .component-image img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }

      .taxonomy {
        margin-top: 2.25rem;
        padding-top: 1.25rem;
        border-top: 1px solid var(--color-border);
        font-size: 0.95rem;
      }

      .taxonomy p {
        margin: 0 0 0.4rem;
      }

      @media print {
        .hero img {
          max-height: 280px;
          object-fit: cover;
        }
        .credit-link {
          display: none;
        }
      }
    `,
  ];

  private renderCredit(url: string) {
    return html`
      <a
        class="credit-link"
        href="${url}"
        target="_blank"
        rel="noopener noreferrer"
        title="Image credit"
        aria-label="Image credit"
      >
        <svg width="14" height="14" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
          <path d="M0 6 L8 6 L10 2 L22 2 L24 6 L32 6 L32 28 L0 28 z M9 17 A7 7 0 0 0 23 17 A7 7 0 0 0 9 17"></path>
        </svg>
        Credit
      </a>
    `;
  }

  render() {
    const r = this.recipe;
    const metaItems: string[] = [];
    if (r.yield) metaItems.push(`Yields: ${r.yield}`);
    if (r.prepTime) metaItems.push(`Preparation time: ${r.prepTime}`);
    if (r.cookTime) metaItems.push(`Cooking time: ${r.cookTime}`);
    if (r.waitTime) metaItems.push(`Waiting time: ${r.waitTime}`);

    const components = resolveComponentRecipes(this.allRecipes, r.components);

    return html`
      <div class="container page" itemscope itemtype="http://schema.org/Recipe">
        ${r.image
          ? html`
              <div class="hero">
                <img itemprop="image" src="${r.image}" alt="${r.title}" decoding="async" />
                ${r.imageCredit ? this.renderCredit(r.imageCredit) : null}
              </div>
            `
          : null}

        <article>
          <header>
            <h1 class="post-title" itemprop="name">${r.title}</h1>
          </header>

          ${metaItems.length > 0
            ? html`
                <div class="meta-bar">
                  ${metaItems.map(
                    (label) => html`<div class="meta-item">${label}</div>`,
                  )}
                </div>
              `
            : null}

          <div class="columns">
            <div>
              ${r.tools.length > 0
                ? html`
                    <section class="section-block">
                      <h2 class="section-heading">Tools</h2>
                      <recipe-checklist .items=${r.tools}></recipe-checklist>
                    </section>
                  `
                : null}
              ${r.ingredients.length > 0
                ? html`
                    <section class="section-block">
                      <h2 class="section-heading">Ingredients</h2>
                      <recipe-checklist .items=${r.ingredients}></recipe-checklist>
                    </section>
                  `
                : null}
            </div>

            <div>
              ${r.directions.length > 0
                ? html`
                    <section class="section-block">
                      <h2 class="section-heading">Directions</h2>
                      <recipe-checklist .items=${r.directions}></recipe-checklist>
                    </section>
                  `
                : null}
            </div>
          </div>

          ${r.bodyHtml
            ? html`
                <div class="notes" itemprop="description">
                  ${unsafeHTML(r.bodyHtml)}
                </div>
              `
            : null}

          ${components.length > 0
            ? html`
                <div class="components-banner">
                  &darr; Here are the recipes for some of the ingredients listed above &darr;
                </div>
                <div class="components-grid ${components.length > 1 ? 'multi' : ''}">
                  ${components.map(
                    (comp) => html`
                      <section class="component-card">
                        <h3 class="component-title">
                          <a href="#/recipes/${encodeURIComponent(comp.slug)}">${comp.title}</a>
                        </h3>
                        ${comp.image
                          ? html`
                              <div class="component-image">
                                <img
                                  src="${comp.thumbnail ?? comp.image}"
                                  alt="${comp.title}"
                                  width="640"
                                  height="320"
                                  loading="lazy"
                                  decoding="async"
                                />
                                ${comp.imageCredit ? this.renderCredit(comp.imageCredit) : null}
                              </div>
                            `
                          : null}
                        ${comp.tools.length > 0
                          ? html`
                              <div class="section-block">
                                <h2 class="section-heading">Tools</h2>
                                <recipe-checklist .items=${comp.tools}></recipe-checklist>
                              </div>
                            `
                          : null}
                        ${comp.ingredients.length > 0
                          ? html`
                              <div class="section-block">
                                <h2 class="section-heading">Ingredients</h2>
                                <recipe-checklist .items=${comp.ingredients}></recipe-checklist>
                              </div>
                            `
                          : null}
                        ${comp.directions.length > 0
                          ? html`
                              <div class="section-block">
                                <h2 class="section-heading">Steps</h2>
                                <recipe-checklist .items=${comp.directions}></recipe-checklist>
                              </div>
                            `
                          : null}
                        ${comp.bodyHtml
                          ? html`<div class="notes">${unsafeHTML(comp.bodyHtml)}</div>`
                          : null}
                      </section>
                    `,
                  )}
                </div>
              `
            : null}

          <div class="taxonomy">
            ${r.category && r.categorySlug
              ? html`
                  <p>
                    Category:
                    <a href="#/category/${encodeURIComponent(r.categorySlug)}">
                      <span itemprop="recipeCategory">${r.category}</span>
                    </a>
                  </p>
                `
              : null}
            ${r.cuisine && r.cuisineSlug
              ? html`
                  <p>
                    Origin:
                    <a href="#/cuisine/${encodeURIComponent(r.cuisineSlug)}">
                      <span itemprop="recipeCuisine">${r.cuisine}</span>
                    </a>
                  </p>
                `
              : null}
            ${r.tags.length > 0
              ? html`
                  <p>
                    Tags:
                    ${r.tags.map(
                      (tag, i) => html`${i > 0 ? html` &bull; ` : null}<a href="#/tags/${encodeURIComponent(tag.slug)}"><span itemprop="keyword">${tag.label}</span></a>`,
                    )}
                  </p>
                `
              : null}
          </div>
        </article>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'recipe-view': RecipeView;
  }
}
