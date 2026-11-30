import {
    A4_HEIGHT,
    A4_WIDTH,
    PAGE_MARGIN,
    assemblePdf,
    createPdfPage,
    drawPdfFilledRect,
    drawPdfParagraph,
    drawPdfRule,
    drawPdfText,
    formatAsciiMoney,
    pdfColor,
    wrapPdfText,
} from '../../shared/pdfUtils.js';
import { getTemplateTheme } from '../../shared/templateThemes.js';
import { hasBankDetails } from './pdfHtmlBuilder.js';

function safeText(value) {
    return String(value ?? '').replace(/\r?\n/g, ' ');
}

function estimateRowHeight(item) {
    const lines = wrapPdfText(safeText(item?.description || ''), 42);
    return Math.max(lines.length * 12 + 8, 20);
}

function drawDemoWatermark(page, fonts) {
    page.content.push(`BT ${pdfColor('#dc2626', 'rg')} /${fonts.bold} 12 Tf 0.985 -0.174 0.174 0.985 470 802 Tm (DEMO COPY) Tj ET`);
}

function drawPrimaryHeader(page, invoiceData, businessProfile, isDemo, fonts, theme) {
    const businessName = businessProfile?.businessName || businessProfile?.name || 'Invoice';
    const currency = invoiceData.currency || businessProfile?.currency || 'INR';
    const headerY = A4_HEIGHT - 146;

    drawPdfFilledRect(page, PAGE_MARGIN, headerY, 170, 104, theme.primary);
    drawPdfText(page, safeText(businessName), PAGE_MARGIN + 22, headerY + 56, 18, fonts.bold, { color: '#ffffff' });
    drawPdfText(page, 'Invoice', PAGE_MARGIN + 22, headerY + 34, 10, fonts.regular, { color: '#f8fafc' });

    drawPdfText(page, 'INVOICE', 350, A4_HEIGHT - 74, 28, fonts.bold, { color: theme.text });
    let detailY = A4_HEIGHT - 106;
    if (invoiceData.number) detailY = drawPdfText(page, safeText(`Invoice No: ${invoiceData.number}`), 350, detailY, 10, fonts.regular, { color: theme.muted });
    if (invoiceData.date) detailY = drawPdfText(page, safeText(`Date: ${invoiceData.date}`), 350, detailY, 10, fonts.regular, { color: theme.muted });
    if (invoiceData.dueDate) detailY = drawPdfText(page, safeText(`Due: ${invoiceData.dueDate}`), 350, detailY, 10, fonts.regular, { color: theme.muted });
    if (invoiceData.status) detailY = drawPdfText(page, safeText(`Status: ${invoiceData.status}`), 350, detailY, 10, fonts.regular, { color: theme.muted });
    drawPdfText(page, safeText(`Currency: ${currency}`), 350, detailY, 10, fonts.regular, { color: theme.muted });

    if (isDemo) {
        drawPdfText(page, 'DEMO COPY', 468, detailY - 16, 9, fonts.bold, { color: '#dc2626' });
    }

    drawPdfRule(page, PAGE_MARGIN, headerY - 18, A4_WIDTH - PAGE_MARGIN, theme.primary, 1.2);
    return headerY - 42;
}

function drawContinuationHeader(page, invoiceData, businessProfile, fonts, theme) {
    let y = A4_HEIGHT - PAGE_MARGIN;
    y = drawPdfText(page, safeText(businessProfile?.businessName || businessProfile?.name || 'Invoice'), PAGE_MARGIN, y, 16, fonts.bold, { color: theme.text });
    if (invoiceData.number) {
        y = drawPdfText(page, safeText(`Invoice: ${invoiceData.number}`), PAGE_MARGIN, y, 10, fonts.regular, { color: theme.muted });
    }
    y = drawPdfText(page, 'Continued', PAGE_MARGIN, y, 10, fonts.bold, { color: theme.muted });
    drawPdfRule(page, PAGE_MARGIN, y - 10, A4_WIDTH - PAGE_MARGIN, theme.primary);
    return y - 24;
}

function drawDetailCards(page, y, invoiceData, businessProfile, fonts, theme) {
    const leftX = PAGE_MARGIN;
    const rightX = 318;
    const cardY = y - 84;
    const cardHeight = 92;
    const businessName = businessProfile?.businessName || businessProfile?.name || 'Invoice';
    const clientCompany = invoiceData.clientCompanyName || invoiceData.company || invoiceData.clientDetails?.companyName;
    const clientGst = invoiceData.clientGstNumber || invoiceData.clientDetails?.gstNumber;
    const clientAddress = invoiceData.clientAddress || invoiceData.clientDetails?.address;

    drawPdfFilledRect(page, leftX, cardY, 226, cardHeight, theme.card);
    drawPdfFilledRect(page, leftX, cardY, 3, cardHeight, theme.primary);
    drawPdfFilledRect(page, rightX, cardY, 226, cardHeight, theme.card);
    drawPdfFilledRect(page, rightX, cardY, 3, cardHeight, theme.primary);

    let fromY = y - 16;
    fromY = drawPdfText(page, 'From', leftX + 12, fromY, 9, fonts.bold, { color: theme.muted });
    fromY = drawPdfText(page, safeText(businessName), leftX + 12, fromY, 12, fonts.bold, { color: theme.text });
    if (businessProfile?.address) {
        fromY = drawPdfParagraph(page, businessProfile.address, leftX + 12, fromY, 9, fonts.regular, 190, { color: theme.muted });
    }
    if (businessProfile?.email || businessProfile?.phone) {
        fromY = drawPdfText(page, safeText([businessProfile.email, businessProfile.phone].filter(Boolean).join(' | ')), leftX + 12, fromY, 9, fonts.regular, { color: theme.muted });
    }
    if (businessProfile?.gst || businessProfile?.panNumber) {
        drawPdfText(
            page,
            safeText([businessProfile.gst ? `GST: ${businessProfile.gst}` : '', businessProfile.panNumber ? `PAN: ${businessProfile.panNumber}` : ''].filter(Boolean).join(' | ')),
            leftX + 12,
            fromY,
            9,
            fonts.regular,
            { color: theme.muted }
        );
    }

    let billedY = y - 16;
    billedY = drawPdfText(page, 'Billed To', rightX + 12, billedY, 9, fonts.bold, { color: theme.muted });
    if (invoiceData.clientName) billedY = drawPdfText(page, safeText(invoiceData.clientName), rightX + 12, billedY, 12, fonts.bold, { color: theme.text });
    if (clientCompany) billedY = drawPdfText(page, safeText(clientCompany), rightX + 12, billedY, 9, fonts.regular, { color: theme.muted });
    if (clientGst) billedY = drawPdfText(page, safeText(`GST: ${clientGst}`), rightX + 12, billedY, 9, fonts.regular, { color: theme.muted });
    if (clientAddress) drawPdfParagraph(page, clientAddress, rightX + 12, billedY, 9, fonts.regular, 190, { color: theme.muted });

    return cardY - 16;
}

function drawTableHeader(page, y, font, theme) {
    drawPdfFilledRect(page, PAGE_MARGIN, y - 12, A4_WIDTH - PAGE_MARGIN * 2, 28, theme.primary);
    drawPdfText(page, '#', PAGE_MARGIN + 8, y, 9, font, { color: '#ffffff' });
    drawPdfText(page, 'Description', PAGE_MARGIN + 40, y, 9, font, { color: '#ffffff' });
    drawPdfText(page, 'Qty', 306, y, 9, font, { color: '#ffffff' });
    drawPdfText(page, 'Rate', 350, y, 9, font, { color: '#ffffff' });
    drawPdfText(page, 'Tax', 420, y, 9, font, { color: '#ffffff' });
    drawPdfText(page, 'Amount', 486, y, 9, font, { color: '#ffffff' });
    return y - 36;
}

function drawItemRow(page, index, item, y, font, theme, currency) {
    const descriptionLines = wrapPdfText(safeText(item?.description || ''), 42);
    const rowHeight = Math.max(descriptionLines.length * 12 + 8, 20);
    const amount = Number(item?.qty || 0) * Number(item?.rate || 0) * (1 + Number(item?.tax || 0) / 100);

    drawPdfText(page, String(index + 1), PAGE_MARGIN + 8, y, 10, font, { color: theme.text });
    descriptionLines.forEach((line, lineIndex) => {
        drawPdfText(page, line, PAGE_MARGIN + 40, y - lineIndex * 12, 10, font, { color: theme.text });
    });
    drawPdfText(page, String(item?.qty ?? 0), 306, y, 10, font, { color: theme.text });
    drawPdfText(page, formatAsciiMoney(item?.rate, currency), 350, y, 10, font, { color: theme.text });
    drawPdfText(page, `${Number(item?.tax || 0)}`, 420, y, 10, font, { color: theme.text });
    drawPdfText(page, formatAsciiMoney(amount, currency), 486, y, 10, font, { color: theme.text });

    drawPdfRule(page, PAGE_MARGIN, y - rowHeight + 2, A4_WIDTH - PAGE_MARGIN, theme.line);
    return y - rowHeight;
}

function drawAmountRow(page, label, value, y, labelFont, valueFont, emphasize, x, theme) {
    drawPdfText(page, safeText(label), x, y, emphasize ? 13 : 10, labelFont, { color: theme.text });
    drawPdfText(page, safeText(value), x + 128, y, emphasize ? 13 : 10, valueFont, { color: theme.text });
    return y - 16;
}

function drawBottomSummary(page, invoiceData, businessProfile, y, fonts, theme, currency) {
    const leftX = PAGE_MARGIN;
    const summaryX = 335;
    const notes = invoiceData.notes || '';
    const terms = invoiceData.terms || '';
    const hasInfoPanel = Boolean(notes || terms || hasBankDetails(businessProfile));

    if (hasInfoPanel) {
        drawPdfFilledRect(page, leftX, Math.max(PAGE_MARGIN, y - 126), 250, 126, theme.primary);
        let panelY = y - 20;
        if (hasBankDetails(businessProfile)) {
            panelY = drawPdfText(page, 'Payment Info', leftX + 16, panelY, 11, fonts.bold, { color: '#ffffff' });
            const fields = [
                ['Account', businessProfile.bankAccountName],
                ['Bank', businessProfile.bankName],
                ['A/C No', businessProfile.bankAccountNumber],
                ['IFSC', businessProfile.bankIfsc],
                ['UPI', businessProfile.bankUpi],
            ];
            for (const [label, val] of fields) {
                if (val) panelY = drawPdfText(page, safeText(`${label}: ${val}`), leftX + 16, panelY, 8, fonts.regular, { color: '#f8fafc' });
            }
        }
        if (notes) {
            panelY -= hasBankDetails(businessProfile) ? 6 : 0;
            panelY = drawPdfText(page, 'Notes', leftX + 16, panelY, 10, fonts.bold, { color: '#ffffff' });
            panelY = drawPdfParagraph(page, notes, leftX + 16, panelY, 8, fonts.regular, 210, { color: '#f8fafc' });
        }
        if (terms) {
            panelY -= 4;
            panelY = drawPdfText(page, 'Terms', leftX + 16, panelY, 10, fonts.bold, { color: '#ffffff' });
            drawPdfParagraph(page, terms, leftX + 16, panelY, 8, fonts.regular, 210, { color: '#f8fafc' });
        }
    }

    drawPdfRule(page, summaryX, y + 8, A4_WIDTH - PAGE_MARGIN, theme.line);
    y -= 8;
    y = drawAmountRow(page, 'Subtotal:', formatAsciiMoney(invoiceData.subtotal, currency), y, fonts.regular, fonts.bold, false, summaryX, theme);
    y = drawAmountRow(page, 'Tax:', formatAsciiMoney(invoiceData.taxTotal, currency), y, fonts.regular, fonts.bold, false, summaryX, theme);
    y -= 4;
    y = drawAmountRow(page, `Total (${currency}):`, formatAsciiMoney(invoiceData.total, currency), y, fonts.bold, fonts.bold, true, summaryX, theme);
    drawPdfRule(page, summaryX, y - 2, A4_WIDTH - PAGE_MARGIN, theme.text, 0.8);
    drawPdfRule(page, summaryX, Math.max(PAGE_MARGIN + 18, y - 42), summaryX + 112, theme.text, 0.8);
    drawPdfText(page, 'Authorized Signatory', summaryX, Math.max(PAGE_MARGIN + 4, y - 58), 9, fonts.bold, { color: theme.text });
    return y - 72;
}

export function buildFallbackInvoicePdf(invoiceData, businessProfile = {}, templateId = 'modern', isDemo = false) {
    const theme = getTemplateTheme(templateId);
    const currency = invoiceData.currency || businessProfile?.currency || 'INR';
    const pages = [];
    const fonts = { regular: 'F1', bold: 'F2' };

    let page = createPdfPage();
    pages.push(page);
    if (isDemo) drawDemoWatermark(page, fonts);

    page.cursorY = drawPrimaryHeader(page, invoiceData, businessProfile, isDemo, fonts, theme);
    page.cursorY = drawDetailCards(page, page.cursorY, invoiceData, businessProfile, fonts, theme);
    page.cursorY -= 18;
    page.cursorY = drawTableHeader(page, page.cursorY, fonts.bold, theme);

    const items = invoiceData.items || [];
    for (let index = 0; index < items.length; index += 1) {
        const item = items[index];
        const rowHeight = estimateRowHeight(item);

        if (page.cursorY - rowHeight < PAGE_MARGIN + 156) {
            page = createPdfPage();
            pages.push(page);
            if (isDemo) drawDemoWatermark(page, fonts);
            page.cursorY = drawContinuationHeader(page, invoiceData, businessProfile, fonts, theme);
            page.cursorY = drawTableHeader(page, page.cursorY, fonts.bold, theme);
        }

        page.cursorY = drawItemRow(page, index, item, page.cursorY, fonts.regular, theme, currency);
    }

    if (page.cursorY - 118 < PAGE_MARGIN) {
        page = createPdfPage();
        pages.push(page);
        if (isDemo) drawDemoWatermark(page, fonts);
        page.cursorY = drawContinuationHeader(page, invoiceData, businessProfile, fonts, theme);
    }

    page.cursorY -= 12;
    page.cursorY = drawBottomSummary(page, invoiceData, businessProfile, page.cursorY, fonts, theme, currency);

    return assemblePdf(pages);
}
