#!/usr/bin/env node
/**
 * Calculadora CLI em Node.js.
 *
 * Operações suportadas:
 *   - add       (adição)        ->  a + b
 *   - subtract  (subtração)     ->  a - b
 *   - multiply  (multiplicação) ->  a * b
 *   - divide    (divisão)       ->  a / b  (divisão por zero gera erro)
 *   - modulo    (resto)         ->  a % b  (divisor zero gera erro)
 *   - exponentiation (potência) ->  a ** b (resultado não real ou infinito gera erro)
 *   - sqrt      (raiz quadrada) ->  √a     (número negativo gera erro)
 *
 * Uso:
 *   node src/calculator.js <operação> <número1> <número2>
 *
 * Exemplos:
 *   node src/calculator.js add 2 3
 *   node src/calculator.js subtract 5 2
 *   node src/calculator.js multiply 4 3
 *   node src/calculator.js divide 10 2
 *   node src/calculator.js modulo 10 3
 *   node src/calculator.js exponentiation 2 3
 *   node src/calculator.js sqrt 9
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

function validateOperands(...values) {
  if (!values.every(Number.isFinite)) {
    throw new Error('Os operandos devem ser números finitos.');
  }
}

function modulo(a, b) {
  validateOperands(a, b);
  if (b === 0) {
    throw new Error('Módulo por zero não é permitido.');
  }
  return a % b;
}

function exponentiation(a, b) {
  validateOperands(a, b);
  const result = a ** b;
  if (!Number.isFinite(result)) {
    throw new Error('A exponenciação deve resultar em um número real finito.');
  }
  return result;
}

function squareRoot(a) {
  validateOperands(a);
  if (a < 0) {
    throw new Error('Raiz quadrada de número negativo não é permitida.');
  }
  return Math.sqrt(a);
}

const operations = {
  add: addition,
  subtract: subtraction,
  multiply: multiplication,
  divide: division,
  modulo,
  exponentiation,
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

function calculate(operation, a, b) {
  const fn = Object.hasOwn(operations, operation) ? operations[operation] : null;
  if (!fn) {
    throw new Error(`Operação inválida: "${operation}"`);
  }
  return fn(a, b);
}

function main(argv) {
  const [operation, rawA, rawB] = argv;
  if (argv.length !== (operation === 'sqrt' ? 2 : 3)) {
    throw new Error(`Argumentos inválidos.\n${usage()}`);
  }
  if (operation === 'sqrt') {
    return calculate(operation, parseNumber(rawA));
  }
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

module.exports = { addition, subtraction, multiplication, division, modulo, exponentiation, squareRoot };
