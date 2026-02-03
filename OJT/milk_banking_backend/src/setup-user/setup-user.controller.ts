import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { SetupUserService } from './setup-user.service';
import { CreateSetupUserDto } from './dto/create-setup-user.dto';
import { UpdateSetupUserDto } from './dto/update-setup-user.dto';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Setup User')
@Controller({ path: 'setup-user', version: '1' })
export class SetupUserController {
  constructor(private readonly setupUserService: SetupUserService) {}

  @Post()
  create(@Body() createSetupUserDto: CreateSetupUserDto) {
    return this.setupUserService.create(createSetupUserDto);
  }

  @Get()
  findAll(@Query() query: any) {
    console.log('SetupUserController.findAll called');
    if (Object.keys(query).length) {
      return this.setupUserService.findByQuery(query);
    } else {
      return this.setupUserService.findAll();
    }
  }

  @Post('/change-password')
  postNewPassword(@Body() body: any) {
    return this.setupUserService.postNewPassword(body);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.setupUserService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateSetupUserDto: UpdateSetupUserDto,
  ) {
    return this.setupUserService.update(id, updateSetupUserDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.setupUserService.remove(id);
  }
}
