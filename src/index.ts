#!/usr/bin/env node
import { Command } from 'commander';
import { readFilesWithGlob } from './fileReader';
import fs from 'fs';
import path from 'path';
import clipboardy from 'clipboardy';

const program = new Command();

program
    .name('f2j')
    .description('CLI tool สำหรับอ่านไฟล์ทั้งหมดในโฟลเดอร์')
    .argument('<folder>', 'Path ของโฟลเดอร์ (relative หรือ absolute ก็ได้)')
    .option('-o, --output <file>', 'บันทึกผลลัพธ์เป็นไฟล์ JSON')
    .option('-c, --copy', 'คัดลอกผลลัพธ์ไปยัง clipboard')
    .option('--ignore <patterns...>', 'ไม่อ่านไฟล์ที่ match glob pattern')
    .option('--include <patterns...>', 'อ่านเฉพาะไฟล์ที่ match glob pattern (default **/*)')
    .action(
        async (
            folder: string,
            options: {
                output?: string;
                copy?: boolean;
                ignore?: string[];
                include?: string[];
            }
        ) => {
            const folderPath = path.resolve(process.cwd(), folder);

            const includePatterns = options.include?.length ? options.include : ['**/*'];
            const ignorePatterns = options.ignore ?? [];

            const allFiles = await readFilesWithGlob(folderPath, includePatterns, ignorePatterns);

            // แปลง path ให้เป็น relative จาก folder ที่รับมา
            const filesWithRelativePath = allFiles.map((f) => ({
                path: path.relative(folderPath, f.path),
                content: f.content
            }));

            console.log(`อ่านไฟล์ทั้งหมด ${filesWithRelativePath.length} ไฟล์`);

            const resultJSON = JSON.stringify(filesWithRelativePath, null, 2);

            if (options.output) {
                fs.writeFileSync(options.output, resultJSON, 'utf-8');
                console.log(`บันทึกผลลัพธ์ลง ${options.output}`);
            }

            if (options.copy) {
                try {
                    await clipboardy.write(resultJSON);
                    console.log('ผลลัพธ์ถูกคัดลอกไปยัง clipboard แล้ว ✅');
                } catch (err) {
                    console.error('ไม่สามารถคัดลอกไป clipboard:', (err as Error).message);
                }
            }
        }
    );

program.parse();
