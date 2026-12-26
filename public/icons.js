const icons = {
  share: '<path d="M12 15V3m-4 4 4-4 4 4M7 11H5v10h14V11h-2"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  edit: '<path d="M4 15 16 3a3.53 3.53 0 0 1 5 5L9 20l-6 1Zm10-10 5 5"/>',
  pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  calendar:
    '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  book: '<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
  save: '<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-5-7 5V4a1 1 0 0 1 1-1Z"/>',
  search: '<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
  building:
    '<path d="M2 9h20L12 3 2 9Zm2 9h16M2 21h20M6 9v9M10 9v9M14 9v9M18 9v9"/>',
  external: '<path d="M10 5H4v15h15v-6M13 3h8v8m0-8L10 14"/>',
  chart: '<path d="M4 3v17h17M9 15v-5m5 5V4m5 11V8"/>',
  table:
    '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M10 4v16"/>',
  target:
    '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  close: '<path d="m5 5 14 14M5 19 19 5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.3"/>',
  check: '<path stroke-width="3" d="m5 12 5 5 9-10"/>',
  gear: '<path d="m10 2-.6 2.4L7 5.5 4.6 5 2.5 8.4l1.9 1.9v3.4l-1.9 1.9L4.6 19l2.4-.5 2.4 1.1L10 22h4l.6-2.4 2.4-1.1 2.4.5 2.1-3.4-1.9-1.9v-3.4l1.9-1.9L19.4 5l-2.4.5-2.4-1.1L14 2Z"/><circle cx="12" cy="12" r="3.3"/>',
  leaf: '<path d="M20 3C13 6 6 3 4 11c-2 8 9 12 14 5 2-3 2-10 2-13ZM3 21 15 9"/>',
  code: '<path d="m7 6-5 6 5 6m10-12 5 6-5 6M14 4l-4 16"/>',
  screen:
    '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M12 17v4m-5 0h10"/>',
  network:
    '<rect x="9" y="2" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="16" y="16" width="6" height="6" rx="1"/><path d="M12 8v4m-7 4v-4h14v4"/>',
  sort: '<path d="m7 9 5-5 5 5m-10 6 5 5 5-5"/>',
  asc: '<path d="m6 15 6-6 6 6"/>',
  desc: '<path d="m6 9 6 6 6-6"/>',
  light: '<path d="M9 17q0-2-2-4a7 7 0 1 1 10 0q-2 2-2 4ZM9 20h6m-4 2h2"/>',
};
export const icon = (k) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" fill="none">' +
  icons[k] +
  "</svg>";
