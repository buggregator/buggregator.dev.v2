import type { CodeLang } from '../shared/lib/code/code-pieces.ts'
import type { ReplayKind, SignedWebhook } from '../shared/lib/http-dumps/webhook.ts'

// Data of /features/http-dumps (#12111, #12157): one webhook of the shop
// Northwind and one form of its customer, captured with server 2.23.0.

export const WEBHOOK: SignedWebhook = {
  body: '{"id":"evt_81","type":"charge.captured","order":"NW-20418","amount":84.50,"currency":"EUR","description":"Northwind · NW-20418","receipt":"https://pay.example/r/81"}',
  secret: 'northwind-demo-secret',
  signature: 'sha256=55eeca83c8a63ca346622012a177678d72f7c3491725574524f9b5199deb76d4',
}
export const CAPTURED_AT = '12:27:06'

export type ReplayChoice = { kind: Exclude<ReplayKind, 'own'>, label: string, body: string }

export const REPLAY_CHOICES: ReplayChoice[] = [
  { kind: 'same', label: 'As it came', body: WEBHOOK.body },
  { kind: 'amount', label: 'Change the amount', body: WEBHOOK.body.replace('84.50', '8450.00') },
  { kind: 'space', label: 'Add one space', body: WEBHOOK.body.replace('"id":', '"id": ') },
  { kind: 'nosig', label: 'Drop the signature', body: WEBHOOK.body },
]

// The log says «You sent it …».
export const REPLAY_NAMES: Record<ReplayKind, string> = {
  same: 'as it came',
  amount: 'another amount',
  space: 'one more space',
  nosig: 'without the signature',
  own: 'your own change',
}

export type Reencoded = {
  id: string
  label: string
  title: string
  how: string
  // The same body before and after, ⟦⟧ around what differs.
  before: string
  after: string
  signature: string
  fix: { lang: CodeLang, code: string }
}

// Real output: PHP 8.5, Node 25, Python 3, Go 1.27 (json.Marshal of a map).
export const REENCODED: Reencoded[] = [
  {
    id: 'php',
    label: 'PHP',
    title: 'PHP changes the number, the dot and every slash',
    how: 'after json_decode and json_encode',
    before: '{"id":"evt_81","type":"charge.captured","order":"NW-20418","amount":⟦84.50⟧,"currency":"EUR","description":"Northwind ⟦·⟧ NW-20418","receipt":"https:⟦//⟧pay.example⟦/⟧r⟦/⟧81"}',
    after: '{"id":"evt_81","type":"charge.captured","order":"NW-20418","amount":⟦84.5⟧,"currency":"EUR","description":"Northwind ⟦\\u00b7⟧ NW-20418","receipt":"https:⟦\\/\\/⟧pay.example⟦\\/⟧r⟦\\/⟧81"}',
    signature: 'sha256=955e16c5f35c4a2b4b4abd69cc99477ba8fd7479fb89651fa72d20e38688c537',
    fix: { lang: 'php', code: '// Laravel, Symfony: the bytes as they came\n$raw = $request->getContent();' },
  },
  {
    id: 'node',
    label: 'Node.js',
    title: 'Node.js drops a zero',
    how: 'after JSON.parse and JSON.stringify',
    before: '{"id":"evt_81","type":"charge.captured","order":"NW-20418","amount":⟦84.50⟧,"currency":"EUR","description":"Northwind · NW-20418","receipt":"https://pay.example/r/81"}',
    after: '{"id":"evt_81","type":"charge.captured","order":"NW-20418","amount":⟦84.5⟧,"currency":"EUR","description":"Northwind · NW-20418","receipt":"https://pay.example/r/81"}',
    signature: 'sha256=0851fc23afb36445476267e1ed1727ab777c041d3476f90f621c4a459543a582',
    fix: { lang: 'js', code: '// req.body is a Buffer\napp.use(\'/webhooks\', express.raw({ type: \'application/json\' }));' },
  },
  {
    id: 'py',
    label: 'Python',
    title: 'Python adds spaces, and changes the number and the dot',
    how: 'after json.loads and json.dumps',
    before: '{⟦"id":⟧"evt_81"⟦,"type":⟧"charge.captured"⟦,"order":⟧"NW-20418"⟦,"amount":84.50,"currency":⟧"EUR"⟦,"description":⟧"Northwind ⟦·⟧ NW-20418"⟦,"receipt":⟧"https://pay.example/r/81"}',
    after: '{⟦"id": ⟧"evt_81"⟦, "type": ⟧"charge.captured"⟦, "order": ⟧"NW-20418"⟦, "amount": 84.5, "currency": ⟧"EUR"⟦, "description": ⟧"Northwind ⟦\\u00b7⟧ NW-20418"⟦, "receipt": ⟧"https://pay.example/r/81"}',
    signature: 'sha256=5a021ffc86802595eb0350ffccf09d014934c154da7cc5376b4e191416ab6285',
    fix: { lang: 'python', code: '# Flask. FastAPI: await request.body()\nraw = request.get_data()' },
  },
  {
    id: 'go',
    label: 'Go',
    title: 'Go puts the keys in another order',
    how: 'after json.Unmarshal into a map and json.Marshal',
    before: '{"id":"evt_81","type":"charge.captured","order":"NW-20418","amount":⟦84.50⟧,"currency":"EUR","description":"Northwind · NW-20418","receipt":"https://pay.example/r/81"}',
    after: '{⟦"amount"⟧:⟦84.5⟧,"currency":"EUR","description":"Northwind · NW-20418","id":"evt_81","order":"NW-20418","receipt":"https://pay.example/r/81","type":"charge.captured"}',
    signature: 'sha256=486262e02404d02c855c8b0769e6c795d800b579a532ea2b4ae87f0445b7912b',
    fix: { lang: 'go', code: '// before any json.Unmarshal\nraw, err := io.ReadAll(r.Body)' },
  },
]

export type ExportFile = { id: 'curl' | 'http' | 'har', label: string, use: string, name: string, text: string }

// What 2.23.0 exports for the webhook; the port is written as 8000 and the
// time is the one of the page.
export const EXPORT_FILES: ExportFile[] = [
  {
    id: 'curl',
    label: 'cURL',
    use: 'For a shell or a bug report.',
    name: 'webhook.sh',
    text: `curl http://127.0.0.1:8000/webhooks/payments \\
  -H 'Accept: */*' \\
  -H 'Content-Type: application/json' \\
  -H 'User-Agent: Payments-Webhooks/1.0' \\
  -H 'X-Attempt: 1' \\
  -H 'X-Signature: sha256=55eeca83c8a63ca346622012a177678d72f7c3491725574524f9b5199deb76d4' \\
  --data-raw '{"id":"evt_81","type":"charge.captured","order":"NW-20418","amount":84.50,"currency":"EUR","description":"Northwind · NW-20418","receipt":"https://pay.example/r/81"}'
`,
  },
  {
    id: 'http',
    label: '.http',
    use: 'For the HTTP client of JetBrains IDEs and REST Client of VS Code. Keep it next to your code.',
    name: 'webhook.http',
    text: `POST http://127.0.0.1:8000/webhooks/payments
Accept: */*
Content-Type: application/json
User-Agent: Payments-Webhooks/1.0
X-Attempt: 1
X-Signature: sha256=55eeca83c8a63ca346622012a177678d72f7c3491725574524f9b5199deb76d4

{"id":"evt_81","type":"charge.captured","order":"NW-20418","amount":84.50,"currency":"EUR","description":"Northwind · NW-20418","receipt":"https://pay.example/r/81"}
`,
  },
  {
    id: 'har',
    label: 'HAR',
    use: 'For browser dev tools, Postman and Insomnia. It has the answer too, when there was one.',
    name: 'webhook.har',
    text: `{
  "log": {
    "creator": {
      "name": "Buggregator",
      "version": "2"
    },
    "entries": [
      {
        "startedDateTime": "2026-12-24T12:27:06.372Z",
        "time": 0,
        "request": {
          "method": "POST",
          "url": "http://127.0.0.1:8000/webhooks/payments",
          "httpVersion": "HTTP/1.1",
          "cookies": [],
          "headers": [
            {
              "name": "Accept",
              "value": "*/*"
            },
            {
              "name": "Authorization",
              "value": "Basic aHR0cC1kdW1wOg=="
            },
            {
              "name": "Content-Length",
              "value": "166"
            },
            {
              "name": "Content-Type",
              "value": "application/json"
            },
            {
              "name": "User-Agent",
              "value": "Payments-Webhooks/1.0"
            },
            {
              "name": "X-Attempt",
              "value": "1"
            },
            {
              "name": "X-Buggregator-Detected-Type",
              "value": "http-dump"
            },
            {
              "name": "X-Signature",
              "value": "sha256=55eeca83c8a63ca346622012a177678d72f7c3491725574524f9b5199deb76d4"
            }
          ],
          "queryString": [],
          "postData": {
            "mimeType": "application/json",
            "params": [],
            "text": "{\\"id\\":\\"evt_81\\",\\"type\\":\\"charge.captured\\",\\"order\\":\\"NW-20418\\",\\"amount\\":84.50,\\"currency\\":\\"EUR\\",\\"description\\":\\"Northwind · NW-20418\\",\\"receipt\\":\\"https://pay.example/r/81\\"}"
          },
          "headersSize": -1,
          "bodySize": 166
        },
        "response": {
          "status": 0,
          "statusText": "",
          "httpVersion": "HTTP/1.1",
          "cookies": [],
          "headers": [],
          "content": {
            "size": 0,
            "mimeType": "x-unknown",
            "text": ""
          },
          "redirectURL": "",
          "headersSize": -1,
          "bodySize": -1
        },
        "cache": {},
        "timings": {
          "receive": 0,
          "send": 0,
          "wait": 0
        }
      }
    ],
    "version": "1.2"
  }
}
`,
  },
]

export type RequestPartId = 'path' | 'lang' | 'step' | 'order' | 'reason' | 'item' | 'photo' | 'agent' | 'accept' | 'cart' | 'cookie-lang'

const END = '------E3S5Fij9'
const FIELD = `${END}\nContent-Disposition: form-data; `

// The return form as it went over the wire; only the boundary is shorter.
export const RETURN_BYTES: Array<{ text: string, part?: RequestPartId }> = [
  { text: 'POST /returns', part: 'path' },
  { text: '?' },
  { text: 'lang=en', part: 'lang' },
  { text: '&' },
  { text: 'step=2', part: 'step' },
  { text: ' HTTP/1.1\nHost: 127.0.0.1:8000\n' },
  { text: 'User-Agent: Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X)', part: 'agent' },
  { text: '\nCookie: ' },
  { text: 'cart=c_7f21', part: 'cart' },
  { text: '; ' },
  { text: 'lang=en', part: 'cookie-lang' },
  { text: '\n' },
  { text: 'Accept: text/html', part: 'accept' },
  { text: `\nContent-Length: 31441\nContent-Type: multipart/form-data; boundary=----E3S5Fij9\n\n${FIELD}` },
  { text: 'name="order"\n\nNW-20418', part: 'order' },
  { text: `\n${FIELD}` },
  { text: 'name="reason"\n\nArrived torn', part: 'reason' },
  { text: `\n${FIELD}` },
  { text: 'name="item"\n\nBrass table lamp', part: 'item' },
  { text: `\n${FIELD}` },
  { text: 'name="photo"; filename="parcel.jpg"\nContent-Type: image/jpeg\n\n\\xFF\\xD8\\xFF\\xE0\\x00\\x10JFIF … 30,904 bytes', part: 'photo' },
  { text: `\n${END}--\n` },
]

export type RequestPart = {
  id: RequestPartId
  name: string
  value: string
  // Takes the whole width on a phone.
  isLong?: boolean
  image?: { src: string, width: number, height: number, alt: string }
}

// The same request as Buggregator shows it.
export const RETURN_PARTS: Array<{ title: string, parts: RequestPart[] }> = [
  {
    title: 'Request',
    parts: [
      { id: 'path', name: 'POST', value: '/returns', isLong: true },
      { id: 'lang', name: 'lang', value: 'en' },
      { id: 'step', name: 'step', value: '2' },
    ],
  },
  {
    title: 'Post data',
    parts: [
      { id: 'order', name: 'order', value: 'NW-20418' },
      { id: 'reason', name: 'reason', value: 'Arrived torn' },
      { id: 'item', name: 'item', value: 'Brass table lamp', isLong: true },
    ],
  },
  {
    title: 'File, to look at and download',
    parts: [{
      id: 'photo',
      name: 'parcel.jpg',
      value: 'image/jpeg, 30.2 KB',
      image: { src: '/features/http-dumps-parcel.webp', width: 330, height: 248, alt: 'A torn parcel on a doorstep' },
    }],
  },
  {
    title: 'Headers and cookies',
    parts: [
      { id: 'agent', name: 'User-Agent', value: 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X)', isLong: true },
      { id: 'accept', name: 'Accept', value: 'text/html', isLong: true },
      { id: 'cart', name: 'cart', value: 'c_7f21' },
      { id: 'cookie-lang', name: 'lang', value: 'en' },
    ],
  },
]
