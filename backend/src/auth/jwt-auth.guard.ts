import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';

export interface AuthenticatedUser {
  sub: number;
  email: string;
  name: string;
  role: string;
}

export interface AuthenticatedRequest extends Request {
  user: AuthenticatedUser;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = this.extractBearerToken(request);

    if (!token) {
      throw new UnauthorizedException(
        'Autentikasi diperlukan. Sertakan header Authorization: Bearer <token>.',
      );
    }

    try {
      const secret =
        this.configService.get<string>('JWT_SECRET') ||
        'pustakahub-dev-jwt-secret-key-2026-change-in-prod';

      const payload = await this.jwtService.verifyAsync<AuthenticatedUser>(
        token,
        { secret },
      );

      request.user = payload;
      return true;
    } catch {
      throw new UnauthorizedException(
        'Token autentikasi tidak valid atau sudah kedaluwarsa. Silakan login kembali.',
      );
    }
  }

  private extractBearerToken(request: Request): string | undefined {
    const authHeader = request.headers.authorization;
    if (!authHeader) return undefined;
    const [scheme, token] = authHeader.split(' ');
    return scheme === 'Bearer' && token ? token : undefined;
  }
}
