import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middlewares/auth.middleware';
import * as adminService from './admin.service';

export async function listUsers(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { limit, offset, search } = req.query as Record<string, string | undefined>;
    const result = await adminService.listUsers(Number(limit) || 20, Number(offset) || 0, search);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function listEstablishments(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { limit, offset, status } = req.query as Record<string, string | undefined>;
    const result = await adminService.listEstablishments(Number(limit) || 20, Number(offset) || 0, status);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function approveEstablishment(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const est = await adminService.approveEstablishment(req.params.id);
    res.json(est);
  } catch (err) {
    next(err);
  }
}

export async function rejectEstablishment(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const est = await adminService.rejectEstablishment(req.params.id);
    res.json(est);
  } catch (err) {
    next(err);
  }
}

export async function updateUserRole(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { role } = req.body;
    const user = await adminService.updateUserRole(req.params.id, role);
    res.json(user);
  } catch (err) {
    next(err);
  }
}

export async function deleteUser(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    await adminService.deleteUser(req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

export async function deleteReview(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    await adminService.deleteReview(req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

export async function listPlans(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const result = await adminService.listPlans();
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getPlan(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const result = await adminService.getPlan(req.params.id);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function createPlan(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const result = await adminService.createPlan(req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function updatePlan(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const result = await adminService.updatePlan(req.params.id, req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function deletePlan(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    await adminService.deletePlan(req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

export async function reports(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = await adminService.getReports();
    res.json(data);
  } catch (err) {
    next(err);
  }
}
