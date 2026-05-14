import { Injectable } from '@nestjs/common';
import { VerifyCodeStrategy } from '../interface/verify-code-strategy.inteface';
import { UserService } from '../../users/services/users.service';
import { UserEntity } from '../../users/entities/users.entity';

@Injectable()
export class CodeForVerifyEmailStrategy implements VerifyCodeStrategy {
  constructor(private readonly userService: UserService) {}

  async execute(user: UserEntity) {
    await this.userService.setEmailIsVerified(user);
    return '';
  }
}
