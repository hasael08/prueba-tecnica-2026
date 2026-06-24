import { Injectable } from '@nestjs/common';
import * as ExcelJS from 'exceljs';
import { ProductRepository } from '../../infrastructure/persistence/product.repository';

/**
 * Use Case: Export Product Catalog to Excel.
 * Generates an Excel sheet with all products, custom styling,
 * formatting (currency for prices, integers for stock), and column autowidths.
 */
@Injectable()
export class ExportProductsUseCase {
  constructor(private readonly productRepository: ProductRepository) {}

  async execute(): Promise<Buffer> {
    const products = await this.productRepository.findAllForExport();

    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Product Catalog API';
    workbook.created = new Date();

    const worksheet = workbook.addWorksheet('Catálogo de Productos');

    // Define columns
    worksheet.columns = [
      { header: 'ID', key: 'id', width: 10 },
      { header: 'Nombre', key: 'name', width: 35 },
      { header: 'Descripción', key: 'description', width: 45 },
      { header: 'Precio Unitario', key: 'unitPrice', width: 18 },
      { header: 'Stock', key: 'stock', width: 12 },
      { header: 'Categoría', key: 'category', width: 22 },
      { header: 'Estado', key: 'status', width: 15 },
      { header: 'Fecha Creación', key: 'createdAt', width: 22 },
    ];

    // Format header row (Row 1)
    const headerRow = worksheet.getRow(1);
    headerRow.eachCell((cell) => {
      cell.font = { name: 'Arial', size: 11, bold: true, color: { argb: 'FFFFFF' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: '1F4E78' }, // Premium Dark Navy Blue
      };
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'medium' },
        right: { style: 'thin' },
      };
    });
    headerRow.height = 28;

    // Add data rows
    products.forEach((product) => {
      const row = worksheet.addRow({
        id: product.id,
        name: product.name,
        description: product.description || 'Sin descripción',
        unitPrice: Number(product.unitPrice),
        stock: product.stock,
        category: product.category?.name || 'Sin categoría',
        status: product.isActive ? 'Activo' : 'Inactivo',
        createdAt: product.createdAt,
      });

      // Align cells and add soft borders
      row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
        cell.font = { name: 'Arial', size: 10 };
        cell.border = {
          top: { style: 'thin', color: { argb: 'E0E0E0' } },
          left: { style: 'thin', color: { argb: 'E0E0E0' } },
          bottom: { style: 'thin', color: { argb: 'E0E0E0' } },
          right: { style: 'thin', color: { argb: 'E0E0E0' } },
        };

        // Alignments based on columns
        if (colNumber === 1 || colNumber === 7 || colNumber === 8) {
          cell.alignment = { horizontal: 'center', vertical: 'middle' };
        } else if (colNumber === 4 || colNumber === 5) {
          cell.alignment = { horizontal: 'right', vertical: 'middle' };
        } else {
          cell.alignment = { horizontal: 'left', vertical: 'middle' };
        }

        // Cell number formatting
        if (colNumber === 4) {
          cell.numFmt = '"$"#,##0.00';
        }
        if (colNumber === 5) {
          cell.numFmt = '#,##0';
        }
        if (colNumber === 8) {
          cell.numFmt = 'yyyy-mm-dd hh:mm:ss';
        }
      });
      row.height = 22;
    });

    // Write workbook to a buffer
    const buffer = await workbook.xlsx.writeBuffer();
    return Buffer.from(buffer);
  }
}
