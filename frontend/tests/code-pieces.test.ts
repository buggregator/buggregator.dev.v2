// Run: npm run test:features (node --test). Highlighting of the code samples (#12095).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { codePieces, copyableCode, type CodeLang } from '../app/shared/lib/code/code-pieces.ts'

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

test('a class of PHP, an async test of TypeScript, plain output', () => {
  assert.deepEqual(marked('final class A extends B', 'php').map(([, text]) => text), ['final', 'class', 'extends'])
  assert.deepEqual(marked('async () => await f()', 'js').map(([, text]) => text), ['async', 'await'])
  assert.deepEqual(codePieces('# not "a" comment', 'text'), [{ text: '# not "a" comment' }])
  assert.deepEqual(codePieces('', 'text'), [])
})

test('plain code is one piece, empty code none; copying drops the prompts', () => {
  assert.deepEqual(codePieces('a b', 'js'), [{ text: 'a b' }])
  assert.deepEqual(codePieces('', 'sh'), [])
  assert.equal(copyableCode('$ a $ b\n$ c'), 'a $ b\nc')
})
