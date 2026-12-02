const path = require('path');
const { spawnSync } = require('child_process');
const { calculate, parseNumber } = require('../calculator');

const CLI = path.join(__dirname, '..', 'calculator.js');
const run = (...args) => spawnSync('node', [CLI, ...args], { encoding: 'utf8' });

describe('addition', () => {
  test('2 + 3 = 5', () => expect(calculate('add', 2, 3)).toBe(5));
  test('negativos', () => expect(calculate('add', -2, -3)).toBe(-5));
  test('zero é elemento neutro', () => expect(calculate('add', 7, 0)).toBe(7));
  test('decimais', () => expect(calculate('add', 0.5, 0.25)).toBe(0.75));
});

describe('subtraction', () => {
  test('10 - 4 = 6', () => expect(calculate('subtract', 10, 4)).toBe(6));
  test('resultado negativo', () => expect(calculate('subtract', 2, 5)).toBe(-3));
  test('subtrair de si mesmo', () => expect(calculate('subtract', 9, 9)).toBe(0));
});

describe('multiplication', () => {
  test('45 * 2 = 90', () => expect(calculate('multiply', 45, 2)).toBe(90));
  test('por zero', () => expect(calculate('multiply', 8, 0)).toBe(0));
  test('sinais diferentes', () => expect(calculate('multiply', -4, 3)).toBe(-12));
  test('decimais', () => expect(calculate('multiply', 1.5, 2)).toBe(3));
});

describe('division', () => {
  test('20 / 5 = 4', () => expect(calculate('divide', 20, 5)).toBe(4));
  test('resultado decimal', () => expect(calculate('divide', 1, 4)).toBe(0.25));
  test('zero dividido por número', () => expect(calculate('divide', 0, 5)).toBe(0));
  test('divisão por zero lança erro', () => {
    expect(() => calculate('divide', 10, 0)).toThrow('Divisão por zero');
  });
  test('0 / 0 também lança erro', () => {
    expect(() => calculate('divide', 0, 0)).toThrow('Divisão por zero');
  });
});

describe('operação inválida', () => {
  test('desconhecida', () => {
    expect(() => calculate('power', 2, 3)).toThrow('Operação inválida');
  });
  test('propriedades herdadas de Object não são operações', () => {
    expect(() => calculate('toString', 2, 3)).toThrow('Operação inválida');
  });
});

describe('parseNumber', () => {
  test('inteiros, negativos e decimais', () => {
    expect(parseNumber('42')).toBe(42);
    expect(parseNumber('-3.5')).toBe(-3.5);
  });
  test.each(['abc', '', '  ', 'NaN', 'Infinity'])('rejeita "%s"', (v) => {
    expect(() => parseNumber(v)).toThrow('Número inválido');
  });
});

describe('CLI', () => {
  test.each([
    [['add', '2', '3'], '5'],
    [['subtract', '10', '4'], '6'],
    [['multiply', '45', '2'], '90'],
    [['divide', '20', '5'], '4'],
  ])('%j imprime %s', (args, expected) => {
    const r = run(...args);
    expect(r.status).toBe(0);
    expect(r.stdout.trim()).toBe(expected);
  });

  test('divisão por zero retorna erro', () => {
    const r = run('divide', '1', '0');
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('Divisão por zero');
  });

  test('número inválido retorna erro', () => {
    const r = run('add', 'x', '1');
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('Número inválido');
  });

  test('quantidade de argumentos incorreta mostra uso', () => {
    const r = run('add', '1');
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('Uso:');
  });
});
