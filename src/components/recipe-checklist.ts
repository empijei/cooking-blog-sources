import { LitElement, html, css, type PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { sharedStyles } from '../styles/shared.js';

@customElement('recipe-checklist')
export class RecipeChecklist extends LitElement {
  @property({ type: Array })
  items: string[] = [];

  @state()
  private checked = new Set<number>();

  static styles = [
    sharedStyles,
    css`
      :host {
        display: block;
      }

      ul {
        margin: 0;
        padding: 0;
        list-style: none;
      }

      li {
        margin-bottom: 0.65rem;
      }

      .row {
        display: flex;
        flex-flow: row nowrap;
        align-items: flex-start;
        gap: 0.85rem;
        padding: 0.2rem 0.25rem;
        border-radius: 4px;
        cursor: pointer;
        transition: background-color 0.15s ease;
      }

      .row:hover {
        background-color: var(--color-brown-soft);
      }

      .checkbox-wrap {
        position: relative;
        flex: 0 0 24px;
        width: 24px;
        height: 24px;
        margin-top: 1px;
      }

      input[type='checkbox'] {
        position: absolute;
        inset: 0;
        width: 24px;
        height: 24px;
        margin: 0;
        opacity: 0;
        cursor: pointer;
      }

      .checkbox-custom {
        position: absolute;
        inset: 0;
        border-radius: 5px;
        border: 2px solid var(--color-brown);
        background-color: #ffffff;
        pointer-events: none;
        transition: border-color 0.2s ease, background-color 0.2s ease;
      }

      .checkbox-custom::after {
        content: '';
        position: absolute;
        left: 7px;
        top: 2px;
        width: 6px;
        height: 12px;
        border: solid var(--color-brown);
        border-width: 0 3px 3px 0;
        transform: rotate(45deg) scale(0);
        opacity: 0;
        transition: transform 0.2s ease-out, opacity 0.2s ease-out;
      }

      input[type='checkbox']:checked ~ .checkbox-custom::after {
        transform: rotate(45deg) scale(1);
        opacity: 1;
      }

      input[type='checkbox']:focus-visible ~ .checkbox-custom {
        outline: 2px solid var(--color-brown-dark);
        outline-offset: 2px;
      }

      .item-text {
        flex: 1 1 auto;
        min-width: 0;
        line-height: 1.5;
        transition: opacity 0.15s ease;
      }

      .row.is-checked .item-text {
        opacity: 0.55;
        text-decoration: line-through;
      }

      @media print {
        .row:hover {
          background-color: transparent;
        }
      }
    `,
  ];

  willUpdate(changed: PropertyValues<this>) {
    if (changed.has('items')) {
      this.checked = new Set();
    }
  }

  private toggle(index: number) {
    const next = new Set(this.checked);
    if (next.has(index)) {
      next.delete(index);
    } else {
      next.add(index);
    }
    this.checked = next;
  }

  private handleRowClick(index: number, event: Event) {
    const target = event.target as HTMLElement | null;
    if (!target) return;
    // Allow inline links inside checklist items to navigate without toggling.
    if (target.closest('a')) return;
    // Native checkbox change event handles direct clicks on the input itself.
    if (target.tagName === 'INPUT') return;
    this.toggle(index);
  }

  render() {
    return html`
      <ul>
        ${this.items.map((item, index) => {
          const isChecked = this.checked.has(index);
          return html`
            <li>
              <div
                class="row ${isChecked ? 'is-checked' : ''}"
                @click=${(e: Event) => this.handleRowClick(index, e)}
              >
                <span class="checkbox-wrap">
                  <input
                    type="checkbox"
                    .checked=${isChecked}
                    @change=${() => this.toggle(index)}
                  />
                  <span class="checkbox-custom" aria-hidden="true"></span>
                </span>
                <span class="item-text">${unsafeHTML(item)}</span>
              </div>
            </li>
          `;
        })}
      </ul>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'recipe-checklist': RecipeChecklist;
  }
}
