const path = require('path');
const { spawnSync } = require('child_process');
const {
  addition,
  subtraction,
  multiplication,
  division,
  modulo,
  power,
  squareRoot,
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
  test('5 % 2 = 1', () => expect(modulo(5, 2)).toBe(1));
  test('10 % 3 = 1', () => expect(modulo(10, 3)).toBe(1));
  test('divisor maior que o dividendo', () => expect(modulo(2, 5)).toBe(2));
  test('divisor negativo', () => expect(modulo(7, -3)).toBe(1));
  test('divisão exata', () => expect(modulo(10, 5)).toBe(0));
  test('dividendo negativo', () => expect(modulo(-7, 3)).toBe(-1));
  test('decimais', () => expect(modulo(5.5, 2)).toBe(1.5));
  test('módulo por zero lança erro', () => {
    expect(() => modulo(5, 0)).toThrow('Módulo por zero');
  });
});

describe('power', () => {
  test('2 ^ 3 = 8', () => expect(power(2, 3)).toBe(8));
  test('2 ^ 8 = 256', () => expect(power(2, 8)).toBe(256));
  test('zero elevado a zero', () => expect(power(0, 0)).toBe(1));
  test('base 1 com expoente grande', () => expect(power(1, 1000)).toBe(1));
  test('expoente zero', () => expect(power(5, 0)).toBe(1));
  test('expoente negativo', () => expect(power(2, -1)).toBe(0.5));
  test('expoente decimal', () => expect(power(9, 0.5)).toBe(3));
  test('base negativa', () => expect(power(-2, 3)).toBe(-8));
});

describe('squareRoot', () => {
  test('√16 = 4', () => expect(squareRoot(16)).toBe(4));
  test('quadrado perfeito grande', () => expect(squareRoot(144)).toBe(12));
  test('decimal', () => expect(squareRoot(0.25)).toBe(0.5));
  test('-1 lança erro', () => {
    expect(() => squareRoot(-1)).toThrow('número negativo');
  });
  test('-0.0001 lança erro', () => {
    expect(() => squareRoot(-0.0001)).toThrow('número negativo');
  });
  test('raiz de zero', () => expect(squareRoot(0)).toBe(0));
  test('resultado decimal', () => expect(squareRoot(2)).toBeCloseTo(1.41421, 5));
  test('número negativo lança erro', () => {
    expect(() => squareRoot(-4)).toThrow('número negativo');
  });
});

describe('CLI', () => {
  test.each([
    [['add', '2', '3'], '5'],
    [['subtract', '10', '4'], '6'],
    [['multiply', '45', '2'], '90'],
    [['divide', '20', '5'], '4'],
    [['modulo', '5', '2'], '1'],
    [['modulo', '10', '3'], '1'],
    [['power', '2', '3'], '8'],
    [['power', '2', '8'], '256'],
    [['sqrt', '16'], '4'],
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
    const r = run('foo', '2', '3');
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

  test('sqrt com dois argumentos retorna erro de uso', () => {
    const r = run('sqrt', '4', '2');
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('Uso:');
  });

  test('power com um argumento retorna erro de uso', () => {
    const r = run('power', '2');
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('Uso:');
  });

  test('sqrt de negativo retorna erro', () => {
    const r = run('sqrt', '-4');
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('número negativo');
  });

  test('módulo por zero retorna erro', () => {
    const r = run('modulo', '1', '0');
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('Módulo por zero');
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
