import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class FilesService {
  private readonly logger = new Logger(FilesService.name);
  private readonly uploadDir = path.resolve(process.env.STORAGE_LOCAL_PATH || './uploads');

  constructor(private prisma: PrismaService) {
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  async upload(
    workspaceId: string,
    file: Express.Multer.File,
    userId: string,
    folderId?: string,
  ) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    const created = await this.prisma.file.create({
      data: {
        workspaceId,
        folderId: folderId || null,
        name: file.filename,
        originalName: Buffer.from(file.originalname, 'latin1').toString('utf8'),
        mimeType: file.mimetype,
        size: file.size,
        filePath: file.path,
        uploadedById: userId,
        versions: {
          create: {
            version: 1,
            filePath: file.path,
            size: file.size,
            uploadedById: userId,
          },
        },
      },
      include: {
        uploadedBy: {
          select: { id: true, email: true, profile: true },
        },
      },
    });

    return created;
  }

  async findAllInWorkspace(workspaceId: string, folderId?: string) {
    const files = await this.prisma.file.findMany({
      where: {
        workspaceId,
        folderId: folderId === 'root' ? null : (folderId || undefined),
      },
      include: {
        uploadedBy: {
          select: { id: true, email: true, profile: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const folders = await this.prisma.folder.findMany({
      where: {
        workspaceId,
        parentId: folderId === 'root' ? null : (folderId || undefined),
      },
      include: {
        _count: { select: { files: true, children: true } },
      },
      orderBy: { name: 'asc' },
    });

    return { files, folders };
  }

  async findFile(workspaceId: string, fileId: string) {
    const file = await this.prisma.file.findFirst({
      where: { id: fileId, workspaceId },
      include: {
        versions: { orderBy: { version: 'desc' } },
        uploadedBy: { select: { id: true, email: true, profile: true } },
      },
    });

    if (!file) {
      throw new NotFoundException('Document not found in this workspace');
    }

    return file;
  }

  async deleteFile(workspaceId: string, fileId: string) {
    const file = await this.prisma.file.findFirst({
      where: { id: fileId, workspaceId },
    });
    if (!file) throw new NotFoundException('File not found');

    if (fs.existsSync(file.filePath)) {
      try {
        fs.unlinkSync(file.filePath);
      } catch (err: any) {
        this.logger.warn(`Could not delete file from disk: ${err.message}`);
      }
    }

    return this.prisma.file.delete({
      where: { id: fileId },
    });
  }

  async createFolder(workspaceId: string, name: string, parentId?: string) {
    return this.prisma.folder.create({
      data: {
        workspaceId,
        name,
        parentId: parentId || null,
      },
    });
  }
}
