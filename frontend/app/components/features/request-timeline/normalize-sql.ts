// When Buggregator counts two queries as one: `normalizeSQL` of the server
// (modules/sentry/n_plus_one.go, 2.23.0), the same six rules in the same
// order. If one side changes, change the other.

// Go's `\s` is these five characters; the one of JavaScript takes a no-break space too.
const STRING = /'(?:[^']|'')*'/g
const PG_PARAM = /\$\d+\b/g
const NUMBER = /\b\d+(?:\.\d+)?\b/g
const IN_LIST = /\bIN[\t\n\f\r ]*\([\t\n\f\r ]*\?(?:[\t\n\f\r ]*,[\t\n\f\r ]*\?)*[\t\n\f\r ]*\)/gi
const VALUES_LIST = /\bVALUES[\t\n\f\r ]*\([\t\n\f\r ]*\?(?:[\t\n\f\r ]*,[\t\n\f\r ]*\?)*[\t\n\f\r ]*\)(?:[\t\n\f\r ]*,[\t\n\f\r ]*\([\t\n\f\r ]*\?(?:[\t\n\f\r ]*,[\t\n\f\r ]*\?)*[\t\n\f\r ]*\))*/gi
const SPACES = /[\t\n\f\r ]+/g

/** The shape of a query: its strings, numbers and lists become `?`. */
export function normalizeSql(query: string): string {
  return query
    .replace(STRING, '?')
    .replace(PG_PARAM, '?')
    .replace(NUMBER, '?')
    .replace(IN_LIST, 'IN (?)')
    .replace(VALUES_LIST, 'VALUES (?)')
    .replace(SPACES, ' ')
    .trim()
}

/** `capitals`: different for the server, the same but for upper and lower case. */
export type Verdict = 'empty' | 'same' | 'capitals' | 'different'

export function compareQueries(first: string, second: string): Verdict {
  const [a, b] = [normalizeSql(first), normalizeSql(second)]
  if (!a || !b) return 'empty'
  if (a === b) return 'same'
  return a.toLowerCase() === b.toLowerCase() ? 'capitals' : 'different'
}

export const EXAMPLES = [
  { label: 'Other id', first: 'select * from customers where id = 1042', second: 'select * from customers where id = 1043' },
  { label: 'Longer list', first: 'select * from customers where id in (1, 2, 3)', second: 'select * from customers where id in (4, 5, 6, 7, 8)' },
  { label: 'Other text', first: 'select * from products where sku = \'MUG-02\'', second: 'select * from products where sku = \'LAMP-01\'' },
  { label: 'Other column', first: 'select * from customers where id = 1042', second: 'select * from customers where email = \'anna@example.com\'' },
  { label: 'Capitals', first: 'select * from orders where id = 20418', second: 'SELECT * FROM orders WHERE id = 20418' },
]
