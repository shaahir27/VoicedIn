import * as dashboardService from './dashboard.service.js';

export async function getDashboard(req, res, next) {
    try {
        const data = await dashboardService.getDashboardData(req.user.id);
        res.json({ success: true, ...data });
    } catch (err) { next(err); }
}
