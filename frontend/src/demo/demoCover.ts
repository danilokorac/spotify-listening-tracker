/** Draws an abstract cover; the same number always gives the same one. */
export const demoCover = (seed: number) => {
  const color = (shift: number, lightness: number) =>
    `hsl(${(seed * 67 + 20 + shift) % 360} 70% ${lightness}%)`;
  const vary = (factor: number) => ((seed + 3) * factor * 7919) % 300;

  const shapes = [
    () =>
      `<circle cx="${80 + vary(1) / 2}" cy="${90 + vary(2) / 3}" r="85" fill="${color(45, 62)}"/>` +
      `<rect y="205" width="300" height="95" fill="${color(200, 16)}" opacity=".75"/>`,
    () =>
      [0, 1, 2, 3, 4]
        .map(
          (i) =>
            `<circle cx="150" cy="300" r="${270 - i * 50}" fill="${color(i * 22, 30 + i * 9)}"/>`,
        )
        .join(""),
    () =>
      `<path d="M0 220 L90 ${90 + vary(3) / 6} L160 200 L230 ${70 + vary(4) / 5} L300 210 V300 H0Z" fill="${color(180, 20)}"/>` +
      `<circle cx="215" cy="75" r="34" fill="${color(50, 75)}"/>`,
    () =>
      [0, 1, 2, 3, 4, 5]
        .map(
          (i) =>
            `<rect x="${i * 70 - 60}" y="-60" width="34" height="460" transform="rotate(28 150 150)" fill="${color(i * 28, 42 + i * 5)}"/>`,
        )
        .join(""),
  ];

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300">` +
    `<defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="${color(0, 46)}"/><stop offset="1" stop-color="${color(70, 22)}"/></linearGradient></defs>` +
    `<rect width="300" height="300" fill="url(#g)"/>${shapes[seed % shapes.length]()}</svg>`;

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
};
