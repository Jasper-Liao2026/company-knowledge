import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UserService } from '../user/user.service';
import { LoginDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(private readonly userService: UserService) {}

  async login(dto: LoginDto) {
    const user = await this.userService.validateCredentials(
      dto.username,
      dto.password,
    )
    
  }
  // ts 函数返回值约束  数据库操作 promise 多行记录，每个记录字符串
  async findByUsername(username:string):Promise<UserEntity | null>{
    return this.userService.userRepo.findOne({
      where:{username,deleted:false}
    })
  }
}
