import { LitElement, html, css } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import type { Recipe } from '../types.js';
import { sharedStyles } from '../styles/shared.js';
import './recipe-card.js';

@customElement('home-view')
export class HomeView extends LitElement {
  @property({ type: Array })
  recipes: Recipe[] = [];

  @property({ type: String })
  introHtml = '';

  @state()
  private query = '';

  static styles = [
    sharedStyles,
    css`
      :host {
        display: block;
      }

      .home {
        padding: 1.5rem 1rem 2rem;
      }

      .toolbar {
        max-width: 32rem;
        margin: 0 auto 1.5rem;
        position: relative;
      }

      .search-input {
        width: 100%;
        padding: 0.7rem 2.5rem 0.7rem 1rem;
        font-size: 1rem;
        font-family: inherit;
        color: var(--color-fg);
        background: #ffffff;
        border: 2px solid var(--color-border);
        border-radius: 6px;
        transition: border-color 0.15s ease, box-shadow 0.15s ease;
      }

      .search-input:focus {
        outline: none;
        border-color: var(--color-brown);
        box-shadow: 0 0 0 3px rgba(120, 79, 54, 0.15);
      }

      .clear-btn {
        position: absolute;
        top: 50%;
        right: 0.5rem;
        transform: translateY(-50%);
        border: none;
        background: transparent;
        color: var(--color-muted);
        font-size: 1.25rem;
        line-height: 1;
        padding: 0.25rem 0.5rem;
        cursor: pointer;
        border-radius: 4px;
      }

      .clear-btn:hover {
        color: var(--color-fg);
        background: var(--color-brown-soft);
      }

      .empty {
        text-align: center;
        color: var(--color-muted);
        padding: 3rem 1rem;
      }

      .intro {
        max-width: 36rem;
        margin: 3.5rem auto 1.5rem;
        padding: 0 1rem;
        text-align: center;
        color: #444444;
      }

      .intro p {
        margin: 0 0 0.75rem;
      }
    `,
  ];

  private get filteredRecipes(): Recipe[] {
    const visible = this.recipes.filter((r) => !r.hidden);
    const q = this.query.trim().toLowerCase();
    if (!q) return visible;

    return visible.filter((r) => {
      if (r.title.toLowerCase().includes(q)) return true;
      if (r.category?.toLowerCase().includes(q)) return true;
      if (r.cuisine?.toLowerCase().includes(q)) return true;
      if (r.tags.some((t) => t.label.toLowerCase().includes(q))) return true;
      if (r.ingredients.some((i) => i.toLowerCase().includes(q))) return true;
      return false;
    });
  }

  private handleInput(event: Event) {
    this.query = (event.target as HTMLInputElement).value;
  }

  private clearQuery() {
    this.query = '';
  }

  render() {
    const results = this.filteredRecipes;

    return html`
      <div class="home">
        <div class="toolbar">
          <input
            class="search-input"
            type="search"
            placeholder="Filter recipes by name, ingredient, tag..."
            aria-label="Filter recipes"
            .value=${this.query}
            @input=${this.handleInput}
          />
          ${this.query
            ? html`
                <button
                  class="clear-btn"
                  type="button"
                  aria-label="Clear filter"
                  @click=${this.clearQuery}
                >
                  &times;
                </button>
              `
            : null}
        </div>

        ${results.length > 0
          ? html`
              <div class="recipe-grid">
                ${results.map(
                  (recipe, index) =>
                    html`<recipe-card
                      .recipe=${recipe}
                      .eager=${index < 6}
                    ></recipe-card>`,
                )}
              </div>
            `
          : html`
              <p class="empty">
                No recipes match &ldquo;${this.query.trim()}&rdquo;.
              </p>
            `}

        ${this.introHtml
          ? html`<div class="intro">${unsafeHTML(this.introHtml)}</div>`
          : null}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'home-view': HomeView;
  }
}
