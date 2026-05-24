import { PartialType } from '@nestjs/mapped-types';
import { CreateCantineMenuDto } from './create-cantine-menu.dto';

export class UpdateCantineMenuDto extends PartialType(CreateCantineMenuDto) {}
