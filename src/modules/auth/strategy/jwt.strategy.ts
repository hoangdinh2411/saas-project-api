import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Request } from 'express';
import { JwtPayload } from 'jsonwebtoken';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UserService } from '../../users/services/users.service';

@Injectable()
export class JWTAuthStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    configService: ConfigService,
    private readonly userService: UserService,
  ) {
    const jwtSecret = configService.get<string>('JWT_SECRET');
    if (!jwtSecret) {
      throw new Error('JWT_SECRET is not configured');
    }

    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        JWTAuthStrategy.tokenExtractor,
      ]),
      ignoreExpiration: false,
      secretOrKey: jwtSecret,
    });
  }

  private static tokenExtractor(req: Request): string | null {
    const authHeader = req.headers?.authorization;
    console.log('Extracting token from header:', authHeader);
    if (
      authHeader &&
      typeof authHeader === 'string' &&
      authHeader.startsWith('Bearer ')
    ) {
      const token = authHeader.split(' ')[1];
      return token;
    }
    return null;
  }
  async validate(payload: JwtPayload) {
    if (!payload.exp || !payload.id || !payload.type) {
      throw new UnauthorizedException('Token invalid');
    }
    if (payload.exp < Date.now() / 1000) {
      throw new UnauthorizedException('Token expired');
    }

    const user = await this.userService.verifyUser(payload.id);
    if (!user) {
      throw new UnauthorizedException('Token invalid. Account not found');
    }
    return user;
  }
}
