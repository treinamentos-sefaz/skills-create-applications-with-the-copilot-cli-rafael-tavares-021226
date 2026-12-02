const path = require('path');
const { spawnSync } = require('child_process');
const {
  addition, subtraction, multiplication, division, modulo, exponentiation, squareRoot,
} = require('../calculator');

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

describe('modulo', () => {
  test.each([
    [10, 3, 1],
    [0, 3, 0],
    [9, 3, 0],
    [-10, 3, -1],
    [10, -3, 1],
    [5.5, 2, 1.5],
  ])('%s %% %s = %s', (a, b, expected) => {
    expect(modulo(a, b)).toBe(expected);
  });

  test.each([0, -0])('rejeita divisor %s', (b) => {
    expect(() => modulo(10, b)).toThrow('Módulo por zero');
  });
});

describe('exponentiation', () => {
  test.each([
    [2, 3, 8],
    [2, 0, 1],
    [0, 2, 0],
    [0, 0, 1],
    [-2, 3, -8],
    [2, -2, 0.25],
    [9, 0.5, 3],
  ])('%s ** %s = %s', (a, b, expected) => {
    expect(exponentiation(a, b)).toBe(expected);
  });

  test.each([[0, -1], [-1, 0.5], [10, 1000]])(
    'rejeita resultado não real ou infinito para %s ** %s',
    (a, b) => expect(() => exponentiation(a, b)).toThrow('número real finito'),
  );
});

describe('squareRoot', () => {
  test.each([[9, 3], [0, 0], [0.25, 0.5]])('√%s = %s', (a, expected) => {
    expect(squareRoot(a)).toBe(expected);
  });

  test('raiz irracional', () => expect(squareRoot(2)).toBeCloseTo(Math.SQRT2));
  test('rejeita número negativo', () => {
    expect(() => squareRoot(-1)).toThrow('número negativo');
  });
});

describe('validação dos novos operandos', () => {
  test.each([NaN, Infinity, -Infinity, '2', undefined, null])('rejeita %s', (value) => {
    expect(() => modulo(value, 2)).toThrow('números finitos');
    expect(() => modulo(2, value)).toThrow('números finitos');
    expect(() => exponentiation(value, 2)).toThrow('números finitos');
    expect(() => exponentiation(2, value)).toThrow('números finitos');
    expect(() => squareRoot(value)).toThrow('números finitos');
  });
});

describe('CLI', () => {
  test.each([
    [['add', '2', '3'], '5'],
    [['subtract', '10', '4'], '6'],
    [['multiply', '45', '2'], '90'],
    [['divide', '20', '5'], '4'],
    [['modulo', '10', '3'], '1'],
    [['exponentiation', '2', '3'], '8'],
    [['sqrt', '9'], '3'],
    [['sqrt', '0'], '0'],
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

  test.each([
    [['modulo', '1', '0'], 'Módulo por zero'],
    [['sqrt', '-1'], 'número negativo'],
    [['exponentiation', '-1', '0.5'], 'número real finito'],
    [['exponentiation', '0', '-1'], 'número real finito'],
    [['exponentiation', '10', '1000'], 'número real finito'],
    [['sqrt', 'abc'], 'Número inválido'],
    [['sqrt', 'Infinity'], 'Número inválido'],
    [['modulo', 'abc', '2'], 'Número inválido'],
    [['exponentiation', '2', 'NaN'], 'Número inválido'],
    [['sqrt'], 'Uso:'],
    [['sqrt', '9', '2'], 'Uso:'],
    [['modulo', '2'], 'Uso:'],
    [['exponentiation', '2'], 'Uso:'],
  ])('%j retorna erro contendo %s', (args, message) => {
    const r = run(...args);
    expect(r.status).toBe(1);
    expect(r.stdout).toBe('');
    expect(r.stderr).toContain(message);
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
