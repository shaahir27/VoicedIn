import fs from 'fs';
import path from 'path';
import { toBuffer } from './pdfUtils.js';

export function resolveBrowserExecutablePath(puppeteer, env = process.env) {
    if (env.PUPPETEER_EXECUTABLE_PATH) {
        return env.PUPPETEER_EXECUTABLE_PATH;
    }

    const localAppData = env.LOCALAPPDATA || '';
    const programFiles = env.PROGRAMFILES || 'C:\\Program Files';
    const programFilesX86 = env['PROGRAMFILES(X86)'] || 'C:\\Program Files (x86)';

    const candidates = [
        '/usr/bin/google-chrome-stable',
        '/usr/bin/google-chrome',
        '/usr/bin/chromium',
        '/usr/bin/chromium-browser',
        path.join(programFiles, 'Google', 'Chrome', 'Application', 'chrome.exe'),
        path.join(programFilesX86, 'Google', 'Chrome', 'Application', 'chrome.exe'),
        localAppData ? path.join(localAppData, 'Google', 'Chrome', 'Application', 'chrome.exe') : '',
        path.join(programFiles, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
        path.join(programFilesX86, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
        localAppData ? path.join(localAppData, 'Microsoft', 'Edge', 'Application', 'msedge.exe') : '',
    ];

    const systemPath = candidates.find(candidate => candidate && fs.existsSync(candidate));
    if (systemPath) return systemPath;

    try {
        const bundledPath = puppeteer?.executablePath?.();
        return bundledPath && fs.existsSync(bundledPath) ? bundledPath : null;
    } catch {
        return null;
    }
}

export async function renderHtmlToPdfBuffer(html, pdfOptions = {}) {
    const puppeteer = await import('puppeteer');
    const launchOptions = {
        headless: 'new',
        timeout: 60000,
        protocolTimeout: 60000,
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-gpu',
            '--no-first-run',
            '--no-default-browser-check',
        ],
    };

    const executablePath = resolveBrowserExecutablePath(puppeteer.default);
    if (executablePath) {
        launchOptions.executablePath = executablePath;
    }

    const browser = await puppeteer.default.launch(launchOptions);
    try {
        const page = await browser.newPage();
        await page.emulateMediaType('screen');
        await page.setContent(html, { waitUntil: 'networkidle0' });
        const pdfBytes = await page.pdf({
            format: 'A4',
            printBackground: true,
            ...pdfOptions,
        });
        return toBuffer(pdfBytes, 'PDF generator returned an unsupported binary type');
    } finally {
        await browser.close().catch(() => {});
    }
}
