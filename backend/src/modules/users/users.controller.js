import * as userService from './users.service.js';

export async function getProfile(req, res, next) {
    try {
        const user = await userService.getUserProfile(req.user.id);
        res.json({ success: true, user });
    } catch (err) { next(err); }
}

export async function updateProfile(req, res, next) {
    try {
        const user = await userService.updateUserProfile(req.user.id, req.body);
        res.json({ success: true, user });
    } catch (err) { next(err); }
}
