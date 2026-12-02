#!/usr/bin/env node
/**
 * Calculadora CLI em Node.js.
 *
 * Operações suportadas:
 *   - add       (adição)        ->  a + b
 *   - subtract  (subtração)     ->  a - b
 *   - multiply  (multiplicação) ->  a * b
 *   - divide    (divisão)       ->  a / b  (divisão por zero gera erro)
 *   - modulo    (módulo)        ->  a % b  (módulo por zero gera erro)
 *   - power     (potenciação)   ->  a ** b
 *   - sqrt      (raiz quadrada) ->  √n     (número negativo gera erro)
 *
 * Uso:
 *   node src/calculator.js <operação> <número1> <número2>
 *   node src/calculator.js sqrt <número>
 *
 * Exemplos:
 *   node src/calculator.js add 2 3
 *   node src/calculator.js subtract 5 2
 *   node src/calculator.js multiply 4 3
 *   node src/calculator.js divide 10 2
 *   node src/calculator.js modulo 10 3
 *   node src/calculator.js power 2 8
 *   node src/calculator.js sqrt 16
 */

function addition(a, b) {
  return a + b;
}

function subtraction(a, b) {
  return a - b;
}

function multiplication(a, b) {
  return a * b;
}

function division(a, b) {
  if (b === 0) {
    throw new Error('Divisão por zero não é permitida.');
  }
  return a / b;
}

function modulo(a, b) {
  if (b === 0) {
    throw new Error('Módulo por zero não é permitido.');
  }
  return a % b;
}

function power(base, exponent) {
  return base ** exponent;
}

function squareRoot(n) {
  if (n < 0) {
    throw new Error('Raiz quadrada de número negativo não é permitida.');
  }
  return Math.sqrt(n);
}

const operations = {
  add: addition,
  subtract: subtraction,
  multiply: multiplication,
  divide: division,
  modulo,
  power,
  sqrt: squareRoot,
};

function usage() {
  return [
    'Uso: node src/calculator.js <operação> <número1> <número2>',
    '     node src/calculator.js sqrt <número>',
    `Operações: ${Object.keys(operations).join(', ')}`,
  ].join('\n');
}

function parseNumber(value) {
  const trimmed = String(value).trim();
  const n = Number(trimmed);
  if (trimmed === '' || !Number.isFinite(n)) {
    throw new Error(`Número inválido: "${value}"`);
  }
  return n;
}

function main(argv) {
  const [operation, ...rawArgs] = argv;
  const fn = Object.hasOwn(operations, operation) ? operations[operation] : null;
  if (!fn) {
    throw new Error(`Operação inválida: "${operation}"\n${usage()}`);
  }
  if (rawArgs.length !== fn.length) {
    throw new Error(`Argumentos inválidos.\n${usage()}`);
  }
  return fn(...rawArgs.map(parseNumber));
}

if (require.main === module) {
  try {
    console.log(main(process.argv.slice(2)));
  } catch (err) {
    console.error(`Erro: ${err.message}`);
    process.exit(1);
  }
}

module.exports = {
  addition,
  subtraction,
  multiplication,
  division,
  modulo,
  power,
  squareRoot,
};
