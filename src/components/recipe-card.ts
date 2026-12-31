import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import type { Recipe } from '../types.js';
import { sharedStyles } from '../styles/shared.js';

@customElement('recipe-card')
export class RecipeCard extends LitElement {
  @property({ type: Object })
  recipe!: Recipe;

  @property({ type: Boolean })
  eager = false;

  static styles = [
    sharedStyles,
    css`
      :host {
        display: block;
      }

      a.card {
        display: block;
        position: relative;
        aspect-ratio: 2 / 1;
        overflow: hidden;
        background-color: var(--color-brown);
        border-radius: 4px;
        text-decoration: none;
      }

      img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
        opacity: 1;
        transition: opacity 0.2s ease;
      }

      a.card:hover img,
      a.card:focus-visible img {
        opacity: 0.25;
      }

      .scrim {
        position: absolute;
        inset: 0;
        background: linear-gradient(
          to top,
          rgba(0, 0, 0, 0.55) 0%,
          rgba(0, 0, 0, 0.15) 45%,
          rgba(0, 0, 0, 0) 100%
        );
        pointer-events: none;
      }

      h2.title {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        margin: 0;
        padding: 1rem;
        color: #ffffff;
        font-size: 1.5rem;
        font-weight: 700;
        line-height: 1.15;
        text-shadow: 1px 1px 4px #000000;
      }

      a.card:focus-visible {
        outline: 3px solid var(--color-brown-dark);
        outline-offset: 2px;
      }
    `,
  ];

  render() {
    const r = this.recipe;
    return html`
      <a class="card" href="#/recipes/${encodeURIComponent(r.slug)}">
        ${r.image
          ? html`<img
              src="${r.thumbnail ?? r.image}"
              alt="${r.title}"
              width="640"
              height="320"
              loading="${this.eager ? 'eager' : 'lazy'}"
              decoding="async"
            />`
          : null}
        <div class="scrim"></div>
        <h2 class="title">${r.title}</h2>
      </a>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'recipe-card': RecipeCard;
  }
}
