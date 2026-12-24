import {
  Injectable,
  BadRequestException,
  StreamableFile,
} from '@nestjs/common';
import ExcelJS from 'exceljs';
import { ResourcesService } from './resources.service.js';
import { parse, entry } from '../dto/resource.dto.js';
type Scope = Parameters<ResourcesService['list']>[0];
@Injectable()
export class SheetService {
  constructor(private resources: ResourcesService) {}
  async export(s: Scope) {
    const book = new ExcelJS.Workbook();
    const sheet = book.addWorksheet('Resources');
    sheet.addRow([
      'name',
      'description',
      'parentId',
      'iconName',
      'latitude',
      'longitude',
    ]);
    let page = 1;
    while (true) {
      const result = await this.resources.list(s, { page, pageSize: 200 });
      for (const row of result.data)
        sheet.addRow([
          row.name,
          row.description,
          row.parentId,
          row.iconName,
          row.latitude,
          row.longitude,
        ]);
      if (page++ >= result.meta.totalPages) break;
    }
    return new StreamableFile(Buffer.from(await book.xlsx.writeBuffer()), {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      disposition: 'attachment; filename="resources.xlsx"',
    });
  }
  async import(s: Scope, file?: { buffer: Buffer }) {
    if (!file) throw new BadRequestException();
    const book = new ExcelJS.Workbook();
    await book.xlsx.load(file.buffer as never).catch(() => {
      throw new BadRequestException();
    });
    const sheet = book.worksheets[0];
    if (
      !sheet ||
      sheet.rowCount > 501 ||
      sheet.rowCount < 2 ||
      sheet.getCell('A1').text !== 'name'
    )
      throw new BadRequestException();
    const rows = [];
    for (let i = 2; i <= sheet.rowCount; i++) {
      const line = sheet.getRow(i);
      rows.push(
        parse(entry.required({ name: true }), {
          name: line.getCell(1).text,
          description: line.getCell(2).text,
          parentId: line.getCell(3).text || null,
          iconName: line.getCell(4).text,
          latitude:
            sheet.getCell('E1').text === 'latitude' &&
            line.getCell(5).text.trim()
              ? Number(line.getCell(5).text)
              : undefined,
          longitude:
            sheet.getCell('F1').text === 'longitude' &&
            line.getCell(6).text.trim()
              ? Number(line.getCell(6).text)
              : undefined,
        }),
      );
    }
    return this.resources.importRows(s, rows);
  }
}
