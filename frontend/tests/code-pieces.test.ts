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
  assert.deepEqual(marked('} catch (E $e) { throw $thrown', 'php'), [['keyword', 'catch'], ['keyword', 'throw']])
  assert.deepEqual(marked('const constant = \'c\'', 'js'), [['keyword', 'const'], ['string', '\'c\'']])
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
