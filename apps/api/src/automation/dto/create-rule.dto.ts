import { IsString, IsNotEmpty, IsEnum, IsArray, IsOptional, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AutomationTrigger } from '@nexora/shared';

export class CreateRuleDto {
  @ApiProperty({ example: 'Notify team on high priority task' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name: string;

  @ApiPropertyOptional({ example: 'Automatically dispatches notification when a high priority task is created.' })
  @IsString()
  @IsOptional()
  @MaxLength(500)
  description?: string;

  @ApiProperty({ enum: AutomationTrigger, example: AutomationTrigger.TASK_CREATED })
  @IsEnum(AutomationTrigger)
  trigger: AutomationTrigger;

  @ApiProperty({ example: [{ field: 'priority', operator: 'EQUALS', value: 'HIGH' }] })
  @IsArray()
  conditions: any[];

  @ApiProperty({ example: [{ type: 'SEND_NOTIFICATION', payload: { title: 'High Priority Alert' } }] })
  @IsArray()
  actions: any[];
}
