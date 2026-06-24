import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({
    description: 'Nombre de usuario',
    example: 'john_doe',
  })
  @IsString({ message: 'El nombre de usuario debe ser una cadena de texto' })
  username!: string;

  @ApiProperty({
    description: 'Contraseña',
    example: 'password123',
  })
  @IsString({ message: 'La contraseña debe ser una cadena de texto' })
  password!: string;
}
