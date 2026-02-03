import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { SetupUserRolesService } from './setup-user-roles.service';
import { CreateSetupUserRoleDto } from './dto/create-setup-user-role.dto';
import { UpdateSetupUserRoleDto } from './dto/update-setup-user-role.dto';
import { ApiTags } from '@nestjs/swagger';
import { CreateSetupUserRolesFormDto } from 'src/setup-user-roles-forms/dto/create-setup-user-roles-form.dto';

@ApiTags('Setup User Roles')
@Controller({ path: 'setup-user-roles', version: '1' })
export class SetupUserRolesController {
  constructor(private readonly setupUserRolesService: SetupUserRolesService) {}

  @Post()
  create(@Body() createSetupUserRoleDto: CreateSetupUserRoleDto) {
    return this.setupUserRolesService.create(createSetupUserRoleDto);
  }

  @Post('/user-role-forms')
  postUserRoleForms(@Body() body: CreateSetupUserRolesFormDto) {
    return this.setupUserRolesService.createUserRoleForm(body);
  }

  @Get()
  findAll() {
    return this.setupUserRolesService.findAll();
  }

  @Get('/user-role-forms/role/:id')
  findRoleFormsByRoleId(@Param('id') id: string) {
    return this.setupUserRolesService.findUserRoleFormsByRoleId(id);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.setupUserRolesService.findOne(id);
  }

  @Get('/sequence/:seq')
  findOneBySequence(@Param('seq') seq: number) {
    return this.setupUserRolesService.findOneBySequence(seq);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateSetupUserRoleDto: UpdateSetupUserRoleDto,
  ) {
    return this.setupUserRolesService.update(id, updateSetupUserRoleDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.setupUserRolesService.remove(id);
  }

  @Delete('/user-role-forms/:id')
  deleteUserRoleForms(@Param('id') id: string) {
    return this.setupUserRolesService.removeUserRoleForm(id);
  }
}
