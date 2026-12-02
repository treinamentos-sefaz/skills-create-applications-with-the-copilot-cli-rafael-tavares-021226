#!/usr/bin/env node
/**
 * Calculadora CLI em Node.js.
 *
 * Operações suportadas:
 *   - add       (adição)        ->  a + b
 *   - subtract  (subtração)     ->  a - b
 *   - multiply  (multiplicação) ->  a * b
 *   - divide    (divisão)       ->  a / b  (divisão por zero gera erro)
 *
 * Uso:
 *   node src/calculator.js <operação> <número1> <número2>
 *
 * Exemplos:
 *   node src/calculator.js add 2 3
 *   node src/calculator.js subtract 5 2
 *   node src/calculator.js multiply 4 3
 *   node src/calculator.js divide 10 2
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

const operations = {
  add: addition,
  subtract: subtraction,
  multiply: multiplication,
  divide: division,
};

function usage() {
  return [
    'Uso: node src/calculator.js <operação> <número1> <número2>',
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

function calculate(operation, a, b) {
  const fn = Object.hasOwn(operations, operation) ? operations[operation] : null;
  if (!fn) {
    throw new Error(`Operação inválida: "${operation}"`);
  }
  return fn(a, b);
}

function main(argv) {
  if (argv.length !== 3) {
    throw new Error(`Argumentos inválidos.\n${usage()}`);
  }
  const [operation, rawA, rawB] = argv;
  return calculate(operation, parseNumber(rawA), parseNumber(rawB));
}

if (require.main === module) {
  try {
    console.log(main(process.argv.slice(2)));
  } catch (err) {
    console.error(`Erro: ${err.message}`);
    process.exit(1);
  }
}

module.exports = { addition, subtraction, multiplication, division };
