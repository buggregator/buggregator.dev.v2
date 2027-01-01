// Buggregator next to MCP Inspector and the Node.js it needs (#15074). The cells
// are home.binary.rows.<id>.us and .them of the locales, measured for #15069.

/** How it was measured: the file goes out with the server's README (#15075). */
export const ONE_BINARY_SOURCE_URL = 'https://github.com/buggregator/server/blob/master/bench/npx/README.md'

// In the order of the table. `isKey` stands out, `isWide` leaves the table on a phone.
export const ONE_BINARY_ROWS = [
  { id: 'install' },
  { id: 'download', isWide: true },
  { id: 'disk', isKey: true },
  { id: 'rest', isKey: true },
  { id: 'work', isWide: true },
  { id: 'start', isWide: true },
] as const satisfies ReadonlyArray<{ id: string, isKey?: boolean, isWide?: boolean }>
