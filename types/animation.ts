// Element shapes passed from components into the /animations modules.

export interface PreloaderElements {
  center: HTMLElement | null;
  panels: HTMLElement[];
}

export interface HeroElements {
  reveals: HTMLElement[];
  wall: HTMLElement | null;
}

export interface CollectionElements {
  root: HTMLElement;
  header: HTMLElement | null;
  headings: HTMLElement[];
  cards: HTMLElement[];
}

/** A teardown returned by imperative animation initialisers. */
export type Cleanup = () => void;
