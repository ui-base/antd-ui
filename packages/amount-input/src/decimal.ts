/** 有理数：`numer / denom`，且 `denom > 0`。 */
type Ratio = {
  numer: bigint;
  denom: bigint;
};

function gcd(left: bigint, right: bigint): bigint {
  let a = left < 0n ? -left : left;
  let b = right < 0n ? -right : right;
  while (b !== 0n) {
    const next = a % b;
    a = b;
    b = next;
  }
  return a === 0n ? 1n : a;
}

function ratio(numer: bigint, denom: bigint): Ratio {
  if (denom === 0n) {
    throw new RangeError('除数不能为 0');
  }
  if (denom < 0n) {
    numer = -numer;
    denom = -denom;
  }
  const divisor = gcd(numer, denom);
  return { numer: numer / divisor, denom: denom / divisor };
}

function pow10(exp: number): bigint {
  return 10n ** BigInt(exp);
}

/**
 * 把有限数字收成有理数。
 * 走 `toString()`，避免先做二进制浮点运算再换算。
 */
export function numberToRatio(value: number): Ratio {
  if (!Number.isFinite(value)) {
    throw new RangeError('金额必须是有限数字');
  }

  const text = value.toString();
  const matched = /^([+-])?(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/i.exec(text);
  if (!matched) {
    throw new RangeError(`无法解析金额：${text}`);
  }

  const sign = matched[1] === '-' ? -1n : 1n;
  const whole = matched[2] ?? '0';
  const fraction = matched[3] ?? '';
  const exponent = matched[4] ? Number(matched[4]) : 0;
  const digits = `${whole}${fraction}`.replace(/^0+(?=\d)/, '') || '0';
  const scale = fraction.length - exponent;
  const coeff = sign * BigInt(digits);

  if (scale > 0) {
    return ratio(coeff, pow10(scale));
  }
  if (scale < 0) {
    return ratio(coeff * pow10(-scale), 1n);
  }
  return ratio(coeff, 1n);
}

function mulRatio(left: Ratio, right: Ratio): Ratio {
  return ratio(left.numer * right.numer, left.denom * right.denom);
}

function divRatio(left: Ratio, right: Ratio): Ratio {
  return ratio(left.numer * right.denom, left.denom * right.numer);
}

/** 四舍五入，中点远离 0，与常见货币进位一致。 */
function divRoundHalfUp(numer: bigint, denom: bigint): bigint {
  const negative = numer < 0n;
  const absolute = negative ? -numer : numer;
  const quotient = absolute / denom;
  const remainder = absolute % denom;
  const rounded = remainder * 2n >= denom ? quotient + 1n : quotient;
  return negative ? -rounded : rounded;
}

/**
 * 把有理数四舍五入到指定小数位，再转回 number。
 * 超出安全整数时仍返回最接近的 number。
 */
export function roundRatio(value: Ratio, precision: number): number {
  const digits = Math.max(0, Math.floor(precision));
  const scaled = divRoundHalfUp(value.numer * pow10(digits), value.denom);
  if (digits === 0) {
    return Number(scaled);
  }
  return Number(scaled) / 10 ** digits;
}

/** `left * right`，结果保持有理数。 */
export function multiplyNumbers(left: number, right: number): Ratio {
  return mulRatio(numberToRatio(left), numberToRatio(right));
}

/** `left / right`，结果保持有理数。 */
export function divideNumbers(left: number, right: number): Ratio {
  return divRatio(numberToRatio(left), numberToRatio(right));
}

/** `left + right`，结果保持有理数。 */
export function addNumbers(left: number, right: number): Ratio {
  const a = numberToRatio(left);
  const b = numberToRatio(right);
  return ratio(a.numer * b.denom + b.numer * a.denom, a.denom * b.denom);
}

/** `(left / mid) * right`，一次完成避免中间浮点误差。 */
export function mulDivNumbers(left: number, mid: number, right: number): Ratio {
  return divRatio(multiplyNumbers(left, right), numberToRatio(mid));
}
