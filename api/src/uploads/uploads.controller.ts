import {
  ArgumentsHost,
  BadRequestException,
  Catch,
  Controller,
  ExceptionFilter,
  PayloadTooLargeException,
  Post,
  UploadedFile,
  UseFilters,
  UseInterceptors,
} from '@nestjs/common';
import type { Response } from 'express';
import { FileInterceptor } from '@nestjs/platform-express';
import { Throttle } from '@nestjs/throttler';
import { MAX_UPLOAD_BYTES, UploadsService } from './uploads.service';

/** Traduce el error de tamaño de multer a un mensaje claro. */
@Catch(PayloadTooLargeException)
class FileTooLargeFilter implements ExceptionFilter {
  catch(_exception: PayloadTooLargeException, host: ArgumentsHost) {
    host
      .switchToHttp()
      .getResponse<Response>()
      .status(413)
      .json({ statusCode: 413, error: 'Payload Too Large', message: 'La imagen supera el máximo de 4 MB.' });
  }
}

@Controller('admin/uploads')
@UseFilters(FileTooLargeFilter)
export class UploadsController {
  constructor(private readonly uploads: UploadsService) {}

  /** Sube una imagen (campo "file"). Requiere sesión (guard global). */
  @Post()
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  @UseInterceptors(
    FileInterceptor('file', {
      // Sin "dest": multer guarda en memoria y aquí se valida antes de escribir a disco
      limits: { fileSize: MAX_UPLOAD_BYTES, files: 1, fields: 0 },
    }),
  )
  async upload(@UploadedFile() file?: Express.Multer.File) {
    if (!file?.buffer?.length) throw new BadRequestException('Adjunta una imagen.');
    const url = await this.uploads.save(file.buffer);
    return { url };
  }
}
