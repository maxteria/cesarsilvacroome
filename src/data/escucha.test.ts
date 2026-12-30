import assert from 'node:assert/strict';
import test from 'node:test';
import { telefonoWhatsapp } from './escucha.ts';

const casos: [string, string | null][] = [
  ['2942 123456', '5492942123456'],
  ['02942 15 123456', '5492942123456'],
  ['2942-15-123456', '5492942123456'],
  ['+54 9 2942 123456', '5492942123456'],
  ['+54 2942 123456', '5492942123456'],
  ['299 15 4123456', '5492994123456'],
  ['11 15 2345 6789', '5491123456789'],
  ['+56 9 1234 5678', '56912345678'],
  ['123456', null],
  ['15 123456', null],
  ['no tengo', null],
];

for (const [crudo, esperado] of casos) {
  test(`teléfono «${crudo}»`, () => assert.equal(telefonoWhatsapp(crudo), esperado));
}
