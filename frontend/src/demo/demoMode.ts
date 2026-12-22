const STORAGE_KEY = "demo";

/** A build that only contains the demo, such as the public one on GitHub Pages. */
export const isDemoBuild = import.meta.env.VITE_DEMO === "true";

/** In the demo every request is answered in the browser, with made-up music. */
export const isDemo =
  isDemoBuild || sessionStorage.getItem(STORAGE_KEY) === "true";

// Both reload the page, so that no data is carried over between the demo and a real account.
export const enterDemo = () => {
  sessionStorage.setItem(STORAGE_KEY, "true");
  window.location.replace(import.meta.env.BASE_URL);
};

export const exitDemo = () => {
  sessionStorage.removeItem(STORAGE_KEY);
  window.location.assign(import.meta.env.BASE_URL);
};
