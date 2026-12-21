declare const input: string | number;

export function label(value: string | number): string {
  return (value as string).trim();
}

export const narrowed: string = input as string;
