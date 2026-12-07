import {
  Injectable,
  NestMiddleware,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { NextFunction } from 'express';

@Injectable()
export class AuthMiddleware implements NestMiddleware {
  constructor(private jwtService: JwtService) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const authHeader = req.headers['authorization'];
    if (!authHeader) {
      throw new UnauthorizedException('missing authorization header');
    }

    const bearerParts = authHeader.split(' ');
    if (bearerParts.length !== 2 || bearerParts[0] !== 'Bearer') {
      throw new UnauthorizedException('invalid authorization header');
    }

    const token = bearerParts[1];

    if (!token) {
      throw new UnauthorizedException('missing token');
    }

    try {
      const claims = await this.jwtService.verifyAsync(token);
      const now = new Date().getUTCSeconds();
      if (now > claims.exp) {
        throw new UnauthorizedException('token expired');
      }
      req['userId'] = claims.userId;
      next();
    } catch {
      throw new UnauthorizedException('invalid or expired token');
    }
  }
}
