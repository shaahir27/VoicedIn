import { TEMPLATE_METADATA } from '../../shared/templateThemes.js';

export async function listTemplates(req, res) {
    res.json({ success: true, templates: TEMPLATE_METADATA });
}

export async function getTemplate(req, res) {
    const template = TEMPLATE_METADATA.find(t => t.id === req.params.id);
    if (!template) return res.status(404).json({ success: false, message: 'Template not found' });
    res.json({ success: true, template });
}
