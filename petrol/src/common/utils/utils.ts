import * as crypto from 'crypto';

export function sha256string(s: string, salt: string): string {
  const hash = crypto.createHmac('sha256', salt);
  hash.update(s);
  return hash.digest('hex');
}

export function randomString(size: number): string {
  const characters =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < size; i++) {
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return result;
}
