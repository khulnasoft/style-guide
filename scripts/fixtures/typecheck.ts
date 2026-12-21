export function greet(name: string): string {
  return `Hello, ${name}!`;
}

const values = [1, 2, 3];

export function firstValue(): number | undefined {
  return values[0];
}
