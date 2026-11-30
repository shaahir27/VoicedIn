export const TEMPLATES = [
    {
        id: 'modern',
        name: 'Modern',
        description: 'Bright blue header, crisp dividers, and a clean SaaS-style finish.',
        colors: { primary: '#2563EB', secondary: '#0E7490', accent: '#DBEAFE' },
        pdfTheme: {
            primary: '#2563EB',
            page: '#ffffff',
            card: '#DBEAFE',
            text: '#111827',
            muted: '#64748b',
            line: '#BFDBFE',
            font: 'Inter, "Segoe UI", Arial, sans-serif',
        },
        popular: true,
    },
    {
        id: 'classic',
        name: 'Classic',
        description: 'Black-and-white document styling for formal consulting and corporate invoices.',
        colors: { primary: '#111827', secondary: '#6B7280', accent: '#F3F4F6' },
        pdfTheme: {
            primary: '#111827',
            page: '#ffffff',
            card: '#F3F4F6',
            text: '#111827',
            muted: '#4b5563',
            line: '#d1d5db',
            font: 'Georgia, "Times New Roman", serif',
        },
        popular: false,
    },
    {
        id: 'minimal',
        name: 'Minimal',
        description: 'Mostly white space with a sharp teal accent and light table treatment.',
        colors: { primary: '#0F766E', secondary: '#0F172A', accent: '#F0FDFA' },
        pdfTheme: {
            primary: '#0F766E',
            page: '#ffffff',
            card: '#F0FDFA',
            text: '#0f172a',
            muted: '#64748b',
            line: '#99F6E4',
            font: '"Segoe UI", Arial, sans-serif',
        },
        popular: false,
    },
    {
        id: 'elegant',
        name: 'Elegant',
        description: 'Polished rose accents with a softer premium service feel.',
        colors: { primary: '#BE123C', secondary: '#831843', accent: '#FFF1F2' },
        pdfTheme: {
            primary: '#BE123C',
            page: '#fffafa',
            card: '#FFF1F2',
            text: '#2D1320',
            muted: '#7F1D1D',
            line: '#FFE4E6',
            font: 'Georgia, "Times New Roman", serif',
        },
        popular: true,
    },
    {
        id: 'bold',
        name: 'Bold',
        description: 'High-contrast green blocks for energetic startup and product invoices.',
        colors: { primary: '#16A34A', secondary: '#14532D', accent: '#DCFCE7' },
        pdfTheme: {
            primary: '#16A34A',
            page: '#fbfffd',
            card: '#DCFCE7',
            text: '#052e2b',
            muted: '#31534c',
            line: '#86EFAC',
            font: '"Segoe UI", Arial, sans-serif',
        },
        popular: false,
    },
];

export const TEMPLATE_METADATA = TEMPLATES.map(({ pdfTheme: _pdfTheme, ...meta }) => meta);

export function getTemplateTheme(templateId = 'modern') {
    const match = TEMPLATES.find(template => template.id === templateId) || TEMPLATES[0];
    return match.pdfTheme;
}
