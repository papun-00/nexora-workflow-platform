import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Query,
  Body,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Res,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import { diskStorage } from 'multer';
import * as path from 'path';
import * as crypto from 'crypto';
import * as fs from 'fs';
import { FilesService } from './files.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { WorkspaceGuard } from '../common/guards/workspace.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

// Explicitly blocked executable and script extensions
const DANGEROUS_EXTENSIONS = new Set([
  '.exe', '.dll', '.bat', '.cmd', '.sh', '.bin', '.msi',
  '.php', '.phtml', '.php3', '.php4', '.php5', '.phps',
  '.jsp', '.asp', '.aspx', '.cgi', '.pl', '.py', '.rb',
  '.jar', '.vbs', '.ps1', '.hta', '.scr', '.com', '.pif',
]);

// Explicitly allowed safe formats for collaborative workspace
const ALLOWED_EXTENSIONS = new Set([
  '.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx',
  '.txt', '.csv', '.rtf', '.md', '.json', '.xml',
  '.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg',
  '.zip', '.tar', '.gz', '.7z',
]);

const uploadStorage = diskStorage({
  destination: (req, file, cb) => {
    const dir = path.resolve(process.env.STORAGE_LOCAL_PATH || './uploads');
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}`;
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${uniqueSuffix}${ext}`);
  },
});

const fileFilter = (req: any, file: Express.Multer.File, cb: any) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (DANGEROUS_EXTENSIONS.has(ext)) {
    return cb(
      new BadRequestException(
        `Upload blocked: Executable or script files (${ext}) are not permitted for security reasons.`,
      ),
      false,
    );
  }
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    return cb(
      new BadRequestException(
        `Upload blocked: Extension '${ext}' is not supported. Permitted types: Documents (PDF, Office, TXT), Images (PNG, JPG, SVG), and Archives (ZIP).`,
      ),
      false,
    );
  }
  cb(null, true);
};

@ApiTags('Document Management')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, WorkspaceGuard)
@Controller('workspaces/:workspaceId/files')
export class FilesController {
  constructor(private readonly filesService: FilesService) {}

  @Post('upload')
  @ApiOperation({ summary: 'Securely upload a file to the workspace' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: uploadStorage,
      fileFilter,
      limits: { fileSize: 25 * 1024 * 1024 }, // 25 MB max size
    }),
  )
  async upload(
    @Param('workspaceId') workspaceId: string,
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser('id') userId: string,
    @Body('folderId') folderId?: string,
  ) {
    if (!file) {
      throw new BadRequestException('No file provided or file format rejected by security filter');
    }
    return this.filesService.upload(workspaceId, file, userId, folderId);
  }

  @Get()
  @ApiOperation({ summary: 'List all documents and folders in the workspace' })
  async findAll(
    @Param('workspaceId') workspaceId: string,
    @Query('folderId') folderId?: string,
  ) {
    return this.filesService.findAllInWorkspace(workspaceId, folderId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get document metadata' })
  async findOne(
    @Param('workspaceId') workspaceId: string,
    @Param('id') fileId: string,
  ) {
    return this.filesService.findFile(workspaceId, fileId);
  }

  @Get(':id/download')
  @ApiOperation({ summary: 'Download document stream securely with access check' })
  async download(
    @Param('workspaceId') workspaceId: string,
    @Param('id') fileId: string,
    @Res() res: Response,
  ) {
    const file = await this.filesService.findFile(workspaceId, fileId);
    if (!fs.existsSync(file.filePath)) {
      throw new NotFoundException('Physical file not found on disk');
    }

    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "default-src 'none'");
    res.download(file.filePath, file.originalName);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Permanently remove a document' })
  async delete(
    @Param('workspaceId') workspaceId: string,
    @Param('id') fileId: string,
  ) {
    return this.filesService.deleteFile(workspaceId, fileId);
  }

  @Post('folders')
  @ApiOperation({ summary: 'Create a new folder in workspace document tree' })
  async createFolder(
    @Param('workspaceId') workspaceId: string,
    @Body('name') name: string,
    @Body('parentId') parentId?: string,
  ) {
    if (!name || !name.trim()) {
      throw new BadRequestException('Folder name is required');
    }
    return this.filesService.createFolder(workspaceId, name.trim(), parentId);
  }
}
