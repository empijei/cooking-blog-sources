import { LitElement, html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import blogData from 'virtual:blog-data';
import type { Route } from '../types.js';
import { parseHash, taxonomySingular, taxonomyTitle } from '../router.js';
import { sharedStyles } from '../styles/shared.js';
import './home-view.js';
import './recipe-view.js';
import './taxonomy-view.js';

@customElement('blog-app')
export class BlogApp extends LitElement {
  @state()
  private route: Route = parseHash(window.location.hash);

  private readonly onHashChange = () => {
    this.route = parseHash(window.location.hash);
    this.updateDocumentTitle();
    window.scrollTo({ top: 0 });
  };

  static styles = [
    sharedStyles,
    css`
      :host {
        display: flex;
        flex-direction: column;
        min-height: 100vh;
      }

      nav.navigation {
        width: 100%;
        background-color: var(--color-brown);
        background-image:
          linear-gradient(rgba(60, 35, 20, 0.35), rgba(60, 35, 20, 0.35)),
          url('./assets/tile.webp');
        background-size: cover;
        background-position: center;
        color: #ffffff;
        padding: 1rem 1.25rem;
      }

      .nav-inner {
        max-width: var(--container-max);
        margin: 0 auto;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem 1.5rem;
      }

      .nav-title {
        margin: 0;
        font-size: 1.85rem;
        font-weight: 700;
        letter-spacing: 0.06em;
        line-height: 1.1;
      }

      .nav-title a {
        color: #ffffff;
        text-decoration: none;
        text-shadow: 1px 1px 4px rgba(0, 0, 0, 0.55);
      }

      .nav-links {
        display: flex;
        align-items: center;
        gap: 1.25rem;
      }

      .nav-links a {
        color: rgba(255, 255, 255, 0.9);
        font-size: 1.1rem;
        font-weight: 400;
        text-decoration: none;
        text-shadow: 1px 1px 3px rgba(0, 0, 0, 0.65);
        padding-bottom: 2px;
        border-bottom: 2px solid transparent;
      }

      .nav-links a:hover,
      .nav-links a:focus-visible {
        color: #ffffff;
        border-bottom-color: rgba(255, 255, 255, 0.7);
      }

      .nav-links a.active {
        color: #ffffff;
        border-bottom-color: #ffffff;
      }

      @media (max-width: 36em) {
        .nav-inner {
          flex-direction: column;
          text-align: center;
        }
      }

      main.content {
        flex: 1 0 auto;
        background: var(--color-bg);
      }

      .not-found {
        padding: 4rem 1.25rem;
        text-align: center;
      }

      .not-found h1 {
        margin: 0 0 0.5rem;
        color: var(--color-brown);
      }

      footer.footer {
        width: 100%;
        background-color: var(--color-footer-bg);
        text-align: center;
        line-height: 1.6;
        padding: 2.5rem 1.25rem;
        margin-top: 1.5rem;
        color: #444444;
      }

      footer.footer p {
        margin: 0 0 0.35rem;
      }

      @media print {
        nav.navigation,
        footer.footer {
          display: none;
        }
      }
    `,
  ];

  connectedCallback() {
    super.connectedCallback();
    window.addEventListener('hashchange', this.onHashChange);
    this.updateDocumentTitle();
  }

  disconnectedCallback() {
    window.removeEventListener('hashchange', this.onHashChange);
    super.disconnectedCallback();
  }

  private updateDocumentTitle() {
    const siteTitle = blogData.site.title;
    const r = this.route;
    if (r.kind === 'recipe') {
      const recipe = blogData.recipes.find((item) => item.slug === r.slug);
      document.title = recipe ? `${recipe.title} · ${siteTitle}` : `Not Found · ${siteTitle}`;
    } else if (r.kind === 'taxonomy-index') {
      document.title = `${taxonomyTitle(r.taxonomy)} · ${siteTitle}`;
    } else if (r.kind === 'taxonomy-term') {
      document.title = `${taxonomySingular(r.taxonomy)}: ${r.slug} · ${siteTitle}`;
    } else if (r.kind === 'not-found') {
      document.title = `Not Found · ${siteTitle}`;
    } else {
      document.title = siteTitle;
    }
  }

  private isNavActive(section: 'home' | 'category' | 'tags'): boolean {
    const r = this.route;
    if (section === 'home') return r.kind === 'home';
    if (r.kind === 'taxonomy-index' || r.kind === 'taxonomy-term') {
      return r.taxonomy === section;
    }
    return false;
  }

  private renderNotFound() {
    return html`
      <section class="container not-found">
        <h1>404 &mdash; Page Not Found</h1>
        <p>
          Sorry, this page does not exist. Head back to the
          <a href="#/">homepage</a>.
        </p>
      </section>
    `;
  }

  private renderRoute() {
    const r = this.route;
    if (r.kind === 'home') {
      return html`
        <home-view
          .recipes=${blogData.recipes}
          .introHtml=${blogData.site.homeIntroHtml}
        ></home-view>
      `;
    }

    if (r.kind === 'recipe') {
      const recipe = blogData.recipes.find((item) => item.slug === r.slug);
      if (!recipe) return this.renderNotFound();
      return html`
        <recipe-view
          .recipe=${recipe}
          .allRecipes=${blogData.recipes}
        ></recipe-view>
      `;
    }

    if (r.kind === 'taxonomy-index') {
      return html`
        <taxonomy-view
          .recipes=${blogData.recipes}
          .taxonomy=${r.taxonomy}
        ></taxonomy-view>
      `;
    }

    if (r.kind === 'taxonomy-term') {
      return html`
        <taxonomy-view
          .recipes=${blogData.recipes}
          .taxonomy=${r.taxonomy}
          .slug=${r.slug}
        ></taxonomy-view>
      `;
    }

    return this.renderNotFound();
  }

  render() {
    const year = new Date().getFullYear();

    return html`
      <nav class="navigation">
        <div class="nav-inner">
          <h1 class="nav-title">
            <a href="#/">${blogData.site.title}</a>
          </h1>
          <div class="nav-links">
            <a class=${this.isNavActive('home') ? 'active' : ''} href="#/">Home</a>
            <a class=${this.isNavActive('category') ? 'active' : ''} href="#/category">Categories</a>
            <a class=${this.isNavActive('tags') ? 'active' : ''} href="#/tags">Tags</a>
          </div>
        </div>
      </nav>

      <main class="content">
        ${this.renderRoute()}
      </main>

      <footer class="footer">
        <p>${blogData.site.description}</p>
        <p>&copy; ${year} ${blogData.site.author}</p>
      </footer>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'blog-app': BlogApp;
  }
}
