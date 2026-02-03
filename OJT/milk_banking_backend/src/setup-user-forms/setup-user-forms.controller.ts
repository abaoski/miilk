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
import { SetupUserFormsService } from './setup-user-forms.service';
import { CreateSetupUserFormDto } from './dto/create-setup-user-form.dto';
import { UpdateSetupUserFormDto } from './dto/update-setup-user-form.dto';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Setup User Forms')
@Controller({ path: 'setup-user-forms', version: '1' })
export class SetupUserFormsController {
  constructor(private readonly setupUserFormsService: SetupUserFormsService) {}

  @Post()
  create(@Body() createSetupUserFormDto: CreateSetupUserFormDto) {
    return this.setupUserFormsService.create(createSetupUserFormDto);
  }

  @Get()
  findAll(@Query() query: any) {
    if (Object.keys(query).length) {
      return this.setupUserFormsService.findByQuery(query);
    } else {
      return this.setupUserFormsService.findAll();
    }
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.setupUserFormsService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateSetupUserFormDto: UpdateSetupUserFormDto,
  ) {
    return this.setupUserFormsService.update(id, updateSetupUserFormDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.setupUserFormsService.remove(id);
  }
}
