/**
 * Controller for the pure-CSS coffee machine loader (client side only).
 *
 * The animation lives entirely in coffee-loader.css; this class only switches
 * the `data-state` attribute and writes the `--cl-progress` custom property.
 * The HTML itself comes from `coffeeLoaderMarkup()`, so server-rendered markup
 * and client-created loaders are identical.
 */

import {
  COFFEE_LOADER_STATES,
  clampProgress,
  coffeeLoaderMarkup,
  isBusy,
  progressForState,
  type CoffeeLoaderOptions,
  type CoffeeLoaderState,
} from "./markup.js";

export class CoffeeLoader {
  readonly element: HTMLElement;

  private currentState: CoffeeLoaderState;
  private currentProgress: number;

  /**
   * Pass options to create a new loader (then `mount()` it),
   * or an existing `.coffee-loader` element (e.g. server-rendered) to take control of it.
   */
  constructor(target: CoffeeLoaderOptions | HTMLElement = {}) {
    this.element = target instanceof HTMLElement ? target : CoffeeLoader.createElement(target);

    if (!this.element.classList.contains("coffee-loader")) {
      throw new Error("CoffeeLoader: element must be a .coffee-loader rendered by coffeeLoaderMarkup()");
    }

    const state = this.element.dataset.state as CoffeeLoaderState | undefined;
    this.currentState = state !== undefined && COFFEE_LOADER_STATES.includes(state) ? state : "idle";
    this.currentProgress =
      progressForState(this.currentState, parseFloat(this.element.style.getPropertyValue("--cl-progress"))) ?? 0;
  }

  /** Takes control of an existing loader element, typically rendered on the server. */
  static attach(element: HTMLElement): CoffeeLoader {
    return new CoffeeLoader(element);
  }

  get state(): CoffeeLoaderState {
    return this.currentState;
  }

  /** Current progress between 0 and 1 (not meaningful in the "loading" state). */
  get progress(): number {
    return this.currentProgress;
  }

  mount(parent: HTMLElement): this {
    parent.appendChild(this.element);
    return this;
  }

  /** Indeterminate mode: the CSS keyframes loop on their own. */
  start(): this {
    this.element.style.removeProperty("--cl-progress");
    this.element.removeAttribute("aria-valuenow");
    return this.applyState("loading");
  }

  /** Determinate mode: fills the carafe to `value` (0 → 1). Reaching 1 completes the loader. */
  setProgress(value: number): this {
    const clamped = clampProgress(value);
    if (clamped >= 1) {
      return this.complete();
    }
    this.writeProgress(clamped);
    return this.applyState("brewing");
  }

  complete(): this {
    this.writeProgress(1);
    return this.applyState("done");
  }

  reset(): this {
    this.writeProgress(0);
    return this.applyState("idle");
  }

  destroy(): void {
    this.element.remove();
  }

  private writeProgress(value: number): void {
    this.currentProgress = value;
    this.element.style.setProperty("--cl-progress", String(value));
    this.element.setAttribute("aria-valuenow", String(Math.round(value * 100)));
  }

  private applyState(state: CoffeeLoaderState): this {
    this.currentState = state;
    this.element.dataset.state = state;
    this.element.setAttribute("aria-busy", String(isBusy(state)));
    return this;
  }

  private static createElement(options: CoffeeLoaderOptions): HTMLElement {
    const template = document.createElement("template");
    template.innerHTML = coffeeLoaderMarkup(options);
    return template.content.firstElementChild as HTMLElement;
  }
}
