type Status = 'idle' | 'loading' | 'done';

export function progress(status: Status): number | undefined {
  switch (status) {
    case 'idle':
      return 0;
    case 'loading':
      return 1;
  }
}
