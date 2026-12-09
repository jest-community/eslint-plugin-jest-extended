import type { TSESLint } from '@typescript-eslint/utils';
import rule, { type MessageIds, type Options } from '../prefer-to-be-array';
import { FlatCompatRuleTester as RuleTester, espreeParser } from './test-utils';

const ruleTester = new RuleTester({
  parser: espreeParser,
  parserOptions: {
    ecmaVersion: 2020,
  },
});

// makes ts happy about the dynamic test generation
const messageId = 'preferToBeArray' as const;

const expectInAndOutValues = [
  ['[] instanceof Array', '[]'],
  ['Array.isArray([])', '[]'],
];

const createTestsForEqualityMatchers = (): Array<
  TSESLint.InvalidTestCase<MessageIds, Options>
> =>
  ['toBe', 'toEqual', 'toStrictEqual']
    .map(matcher =>
      expectInAndOutValues.map(([inValue, outValue]) => [
        {
          code: `expect(${inValue}).${matcher}(true);`,
          errors: [{ messageId, column: 10 + inValue.length, line: 1 }],
          output: `expect(${outValue}).toBeArray();`,
        },
        {
          code: `expect(${inValue}).not.${matcher}(true);`,
          errors: [{ messageId, column: 14 + inValue.length, line: 1 }],
          output: `expect(${outValue}).not.toBeArray();`,
        },
        {
          code: `expect(${inValue}).${matcher}(false);`,
          errors: [{ messageId, column: 10 + inValue.length, line: 1 }],
          output: `expect(${outValue}).not.toBeArray();`,
        },
        {
          code: `expect(${inValue}).not.${matcher}(false);`,
          errors: [{ messageId, column: 14 + inValue.length, line: 1 }],
          output: `expect(${outValue}).toBeArray();`,
        },
      ]),
    )
    .reduce((arr, cur) => arr.concat(cur), [])
    .reduce((arr, cur) => arr.concat(cur), []);

ruleTester.run('prefer-to-be-array', rule, {
  valid: [
    'expect.hasAssertions',
    'expect.hasAssertions()',
    'expect',
    'expect()',
    'expect().toBe(true)',
    'expect([]).toBe(true)',
    'expect([])["toBe"](true)',
    'expect([]).toBeArray()',
    'expect([]).not.toBeArray()',
    'expect([] instanceof Object).not.toBeArray()',
    'expect([]).not.toBeInstanceOf(Object)',
    'expect(Array.isArray()).toBe(true)',
    'expect(Array.isArray([], 1)).toBe(true)',
    'expect(Array.isArray(...values)).toBe(true)',
  ],
  invalid: [
    ...createTestsForEqualityMatchers(),
    ...expectInAndOutValues
      .map(([inValue, outValue]) => [
        {
          code: `expect(${inValue}).toBeTrue();`,
          errors: [{ messageId, column: 10 + inValue.length, line: 1 }],
          output: `expect(${outValue}).toBeArray();`,
        },
        {
          code: `expect(${inValue}).not.toBeTrue();`,
          errors: [{ messageId, column: 14 + inValue.length, line: 1 }],
          output: `expect(${outValue}).not.toBeArray();`,
        },
        {
          code: `expect(${inValue}).toBeFalse();`,
          errors: [{ messageId, column: 10 + inValue.length, line: 1 }],
          output: `expect(${outValue}).not.toBeArray();`,
        },
        {
          code: `expect(${inValue}).not.toBeFalse();`,
          errors: [{ messageId, column: 14 + inValue.length, line: 1 }],
          output: `expect(${outValue}).toBeArray();`,
        },
      ])
      .reduce((arr, cur) => arr.concat(cur), []),

    {
      code: 'expect(Array["isArray"]([])).toBe(true);',
      output: 'expect([]).toBeArray();',
      errors: [{ messageId, column: 30, line: 1 }],
    },
    {
      code: 'expect(Array[`isArray`]([])).toBe(true);',
      output: 'expect([]).toBeArray();',
      errors: [{ messageId, column: 30, line: 1 }],
    },
    {
      code: 'expect([]).toBeInstanceOf(Array);',
      output: 'expect([]).toBeArray();',
      errors: [{ messageId, column: 12, line: 1 }],
    },
    {
      code: 'expect([]).not.toBeInstanceOf(Array);',
      output: 'expect([]).not.toBeArray();',
      errors: [{ messageId, column: 16, line: 1 }],
    },
    {
      code: 'expect(requestValues()).resolves.toBeInstanceOf(Array);',
      output: 'expect(requestValues()).resolves.toBeArray();',
      errors: [{ messageId, column: 34, line: 1 }],
    },
    {
      code: 'expect(queryApi()).rejects.not.toBeInstanceOf(Array);',
      output: 'expect(queryApi()).rejects.not.toBeArray();',
      errors: [{ messageId, column: 32, line: 1 }],
    },
    {
      code: 'expect((a ?? b) instanceof Array).toBe(true);',
      output: 'expect(a ?? b).toBeArray();',
      errors: [{ messageId, column: 35, line: 1 }],
    },
    {
      code: 'expect(\n  Array.isArray(\n    value,\n  ),\n).toBe(true);',
      output: 'expect(\n  value,\n).toBeArray();',
      errors: [{ messageId, column: 3, line: 5 }],
    },
    {
      code: 'expect(value).toBeInstanceOf(\n  Array,\n);',
      output: 'expect(value).toBeArray();',
      errors: [{ messageId, column: 15, line: 1 }],
    },
    {
      code: 'expect(value).toBeInstanceOf( Array, );',
      output: 'expect(value).toBeArray();',
      errors: [{ messageId, column: 15, line: 1 }],
    },
  ],
});
