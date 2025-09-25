import fg from 'fast-glob';
import fs from 'fs/promises';

export interface FileContent {
    path: string;
    content: string;
}

/**
 * อ่านไฟล์จาก folder ด้วย glob include/exclude
 */
export async function readFilesWithGlob(
    folder: string,
    includePatterns: string[] = ['**/*'], // default อ่านทุกไฟล์
    ignorePatterns: string[] = []
): Promise<FileContent[]> {
    // fast-glob options
    const entries = await fg(includePatterns, {
        cwd: folder,
        ignore: ignorePatterns,
        absolute: true,
        onlyFiles: true
    });

    const filesContent: FileContent[] = [];

    for (const filePath of entries) {
        try {
            const content = await fs.readFile(filePath, 'utf-8');
            filesContent.push({ path: filePath, content });
        } catch (err) {
            console.error(`ไม่สามารถอ่านไฟล์ ${filePath}:`, (err as Error).message);
        }
    }

    return filesContent;
}
