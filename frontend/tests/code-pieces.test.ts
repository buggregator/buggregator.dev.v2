// Run: npm run test:features (node --test). Highlighting of the code samples (#12095).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { codePieces, copyableCode, markPieces, type CodeLang } from '../app/shared/lib/code/code-pieces.ts'

const marked = (code: string, lang: CodeLang) => {
  const pieces = codePieces(code, lang)
  assert.equal(pieces.map(p => p.text).join(''), code)
  return pieces.filter(p => p.kind).map(p => [p.kind, p.text])
}

test('shell: comment, prompt, strings over several lines', () => {
  assert.deepEqual(marked('# hi\n$ curl http://a/#b \'x\ny\' "z" # end', 'sh'), [
    ['comment', '# hi'], ['prompt', '$ '], ['string', '\'x\ny\''], ['string', '"z"'], ['comment', '# end'],
  ])
})

test('env, yaml, php, js', () => {
  assert.deepEqual(marked('A=b   # c', 'env'), [['string', 'b'], ['comment', '# c']])
  assert.deepEqual(marked('endpoint: http://a:1', 'yaml'), [['string', 'http://a:1']])
  assert.deepEqual(marked('use A;\nf(\'http://a\'); // x', 'php'), [['keyword', 'use'], ['string', '\'http://a\''], ['comment', '// x']])
  assert.deepEqual(marked('from a import b\nx=False # c', 'python'), [['keyword', 'from'], ['keyword', 'import'], ['keyword', 'False'], ['comment', '# c']])
  assert.deepEqual(marked('rules:\n  - name: a: b\n    body: \'{"c": 1}\'', 'rule'), [['keyword', 'rules'], ['keyword', 'name'], ['keyword', 'body']])
  assert.deepEqual(marked('} catch (E $e) { throw $thrown', 'php'), [['keyword', 'catch'], ['keyword', 'throw']])
  assert.deepEqual(marked('const constant = \'c\'', 'js'), [['keyword', 'const'], ['string', '\'c\'']])
})

test('phpFull: variables and names too, and a string stays whole', () => {
  assert.deepEqual(marked('$order = $this->orders->find($number);', 'phpFull'), [
    ['variable', '$order'], ['variable', '$this'], ['name', 'find'], ['variable', '$number'],
  ])
  assert.deepEqual(marked('final class A { function b(string $c)', 'phpFull'), [
    ['keyword', 'final'], ['keyword', 'class'], ['name', 'A'], ['keyword', 'function'], ['name', 'b'], ['keyword', 'string'], ['variable', '$c'],
  ])
  assert.deepEqual(marked('ray("Next: $number")', 'phpFull'), [['name', 'ray'], ['string', '"Next: $number"']])
  assert.deepEqual(marked('foreach ($a as $b)', 'phpFull').map(([kind]) => kind), ['keyword', 'variable', 'keyword', 'variable'])
})

test('python, ruby', () => {
  assert.deepEqual(marked('with a(\'b\') as c: # d', 'python'), [['keyword', 'with'], ['string', '\'b\''], ['keyword', 'as'], ['comment', '# d']])
  assert.deepEqual(marked('# a\nb: \'c\'', 'ruby'), [['comment', '# a'], ['string', '\'c\'']])
})

test('plain code is one piece, empty code none; copying drops the prompts', () => {
  assert.deepEqual(codePieces('a b', 'js'), [{ text: 'a b' }])
  assert.deepEqual(codePieces('', 'sh'), [])
  assert.equal(copyableCode('$ a $ b\n$ c'), 'a $ b\nc')
})

test('config: its keys, not the ones inside a value', () => {
  assert.deepEqual(marked('proxy_rules:\n  - host: "*.a"\n    headers: { Retry-After: "2" } # c', 'config'), [
    ['keyword', 'proxy_rules'], ['keyword', 'host'], ['string', '"*.a"'], ['keyword', 'headers'], ['string', '"2"'], ['comment', '# c'],
  ])
})

test('the words to look at are a piece of their own', () => {
  const code = 'return a(b, timeout=5)'
  const pieces = markPieces(codePieces(code, 'python'), 'timeout')
  assert.equal(pieces.map(p => p.text).join(''), code)
  assert.deepEqual(pieces.filter(p => p.isMarked).map(p => p.text), ['timeout'])
  assert.deepEqual(markPieces([{ text: 'x', kind: 'string' }], 'x'), [{ text: 'x', kind: 'string', isMarked: true }])
  assert.deepEqual(markPieces([{ text: 'x' }], 'y'), [{ text: 'x' }])
})
