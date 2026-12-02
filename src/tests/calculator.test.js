const path = require('path');
const { spawnSync } = require('child_process');
const { addition, subtraction, multiplication, division } = require('../calculator');

const CLI = path.join(__dirname, '..', 'calculator.js');
const run = (...args) => spawnSync('node', [CLI, ...args], { encoding: 'utf8' });

describe('addition', () => {
  test('2 + 3 = 5', () => expect(addition(2, 3)).toBe(5));
  test('negativos', () => expect(addition(-2, -3)).toBe(-5));
  test('zero é elemento neutro', () => expect(addition(7, 0)).toBe(7));
  test('decimais', () => expect(addition(0.5, 0.25)).toBe(0.75));
});

describe('subtraction', () => {
  test('10 - 4 = 6', () => expect(subtraction(10, 4)).toBe(6));
  test('resultado negativo', () => expect(subtraction(2, 5)).toBe(-3));
  test('subtrair de si mesmo', () => expect(subtraction(9, 9)).toBe(0));
});

describe('multiplication', () => {
  test('45 * 2 = 90', () => expect(multiplication(45, 2)).toBe(90));
  test('por zero', () => expect(multiplication(8, 0)).toBe(0));
  test('sinais diferentes', () => expect(multiplication(-4, 3)).toBe(-12));
  test('decimais', () => expect(multiplication(1.5, 2)).toBe(3));
});

describe('division', () => {
  test('20 / 5 = 4', () => expect(division(20, 5)).toBe(4));
  test('resultado decimal', () => expect(division(1, 4)).toBe(0.25));
  test('zero dividido por número', () => expect(division(0, 5)).toBe(0));
  test('divisão por zero lança erro', () => {
    expect(() => division(10, 0)).toThrow('Divisão por zero');
  });
  test('0 / 0 também lança erro', () => {
    expect(() => division(0, 0)).toThrow('Divisão por zero');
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

  test('operação inválida retorna erro', () => {
    const r = run('power', '2', '3');
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('Operação inválida');
  });

  test('propriedades herdadas de Object não são operações', () => {
    const r = run('toString', '2', '3');
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('Operação inválida');
  });

  test.each(['abc', '', 'NaN', 'Infinity'])('rejeita número inválido "%s"', (v) => {
    const r = run('add', v, '1');
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('Número inválido');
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
