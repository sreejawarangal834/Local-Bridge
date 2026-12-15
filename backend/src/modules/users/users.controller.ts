import { Body, Controller, Get, Patch, Post, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { UsersService } from './users.service';
import { RegisterUserDto } from './dto/register-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@ApiTags('users')
@ApiBearerAuth()
@Controller('api/users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  private userId(request: Request): string {
    return (request as Request & { userId?: string }).userId as string;
  }

  @Post('register')
  @ApiOperation({ summary: 'Register a user with personal details and optional initial profiles' })
  async register(@Req() request: Request, @Body() body: RegisterUserDto) {
    const sessionUserId = (request as Request & { userId?: string }).userId;
    const user = await this.users.register(body.toInput(), sessionUserId);
    return { success: true, data: user };
  }

  @Get('me')
  @ApiOperation({ summary: 'Fetch the current user' })
  async me(@Req() request: Request) {
    const user = await this.users.loadSessionUser(this.userId(request));
    return { success: true, data: user };
  }

  @Patch('me')
  @ApiOperation({ summary: 'Update personal details for the current user' })
  async updateMe(@Req() request: Request, @Body() body: UpdateUserDto) {
    const user = await this.users.update(this.userId(request), body.toInput());
    return { success: true, data: user };
  }
}
