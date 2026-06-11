import type { Request, Response, NextFunction } from 'express';
import { success, error } from '../lib/response.js';
import type { CreateSchemeRequest, UpdateSchemeRequest, SolarDataFile } from '../../shared/types.js';
import {
  getAllSchemes,
  getSchemesList,
  getSchemeById,
  createScheme,
  updateScheme,
  deleteScheme,
  getDefaultParams,
  updateDefaultParams,
  getFullData,
  replaceFullData,
  setLastActiveScheme,
} from '../lib/dataService.js';

export async function handleGetAllData(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const data = await getAllSchemes();
    res.status(200).json(success(data));
  } catch (err) {
    next(err);
  }
}

export async function handlePutAllData(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const body = req.body as SolarDataFile;
    const data = await replaceFullData(body);
    res.status(200).json(success(data));
  } catch (err) {
    const e = err instanceof Error ? err.message : '数据保存失败';
    const { response, statusCode } = error<never>(e, 400);
    res.status(statusCode).json(response);
  }
}

export async function handleGetSchemes(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const schemes = await getSchemesList();
    res.status(200).json(success(schemes));
  } catch (err) {
    next(err);
  }
}

export async function handlePostScheme(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const body = req.body as CreateSchemeRequest;
    if (!body || typeof body.name !== 'string') {
      const { response, statusCode } = error<never>('缺少方案名称字段 name', 400);
      res.status(statusCode).json(response);
      return;
    }
    const scheme = await createScheme(body);
    res.status(201).json(success(scheme));
  } catch (err) {
    const e = err instanceof Error ? err.message : '创建方案失败';
    const { response, statusCode } = error<never>(e, 400);
    res.status(statusCode).json(response);
  }
}

export async function handleGetScheme(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = req.params;
    const scheme = await getSchemeById(id);
    if (!scheme) {
      const { response, statusCode } = error<never>('方案不存在', 404);
      res.status(statusCode).json(response);
      return;
    }
    res.status(200).json(success(scheme));
  } catch (err) {
    next(err);
  }
}

export async function handlePutScheme(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = req.params;
    const body = req.body as UpdateSchemeRequest;
    const scheme = await updateScheme(id, body);
    if (!scheme) {
      const { response, statusCode } = error<never>('方案不存在', 404);
      res.status(statusCode).json(response);
      return;
    }
    res.status(200).json(success(scheme));
  } catch (err) {
    const e = err instanceof Error ? err.message : '更新方案失败';
    const { response, statusCode } = error<never>(e, 400);
    res.status(statusCode).json(response);
  }
}

export async function handleDeleteScheme(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = req.params;
    const deleted = await deleteScheme(id);
    if (!deleted) {
      const { response, statusCode } = error<never>('方案不存在', 404);
      res.status(statusCode).json(response);
      return;
    }
    res.status(200).json(success({ deleted: true }));
  } catch (err) {
    next(err);
  }
}

export async function handlePatchActiveScheme(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = req.params;
    await setLastActiveScheme(id);
    res.status(200).json(success({ activeSchemeId: id }));
  } catch (err) {
    next(err);
  }
}

export async function handleGetConfig(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const defaults = await getDefaultParams();
    res.status(200).json(success(defaults));
  } catch (err) {
    next(err);
  }
}

export async function handlePutConfig(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const body = req.body;
    const defaults = await updateDefaultParams(body);
    res.status(200).json(success(defaults));
  } catch (err) {
    const e = err instanceof Error ? err.message : '配置更新失败';
    const { response, statusCode } = error<never>(e, 400);
    res.status(statusCode).json(response);
  }
}
