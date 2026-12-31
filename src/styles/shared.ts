import { css } from 'lit';

export const sharedStyles = css`
  :host {
    --color-brown: #784f36;
    --color-brown-dark: #5d3c28;
    --color-brown-soft: #f6f1ed;
    --color-bg: #ffffff;
    --color-fg: #222222;
    --color-muted: #666666;
    --color-border: #e5ded8;
    --color-footer-bg: #eeeeee;
    --container-max: 64rem;
    --font-sans: system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    box-sizing: border-box;
    color: var(--color-fg);
    font-family: var(--font-sans);
    line-height: 1.5;
  }

  *, *::before, *::after {
    box-sizing: border-box;
  }

  a {
    color: var(--color-brown);
    text-decoration: underline;
    text-underline-offset: 2px;
  }

  a:hover {
    color: var(--color-brown-dark);
  }

  img {
    max-width: 100%;
    height: auto;
  }

  .container {
    max-width: var(--container-max);
    margin: 0 auto;
    padding: 0 1.25rem;
  }

  .recipe-grid {
    display: grid;
    grid-template-columns: repeat(1, minmax(0, 1fr));
    gap: 1rem;
  }

  @media (min-width: 40em) {
    .recipe-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (min-width: 64em) {
    .recipe-grid {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }
`;
