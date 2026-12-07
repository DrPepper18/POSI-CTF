import { randomString } from 'src/common/utils/utils';

export const config = {
  hashSalt: randomString(64),
  flag: process.env.FLAG,
};
