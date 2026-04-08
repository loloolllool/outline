import Router from "koa-router";
import auth from "@server/middlewares/authentication";
import validate from "@server/middlewares/validate";
import { Document } from "@server/models";
import { authorize } from "@server/policies";
import type { APIContext } from "@server/types";
import DocumentClassification from "../model/DocumentClassification";
import * as T from "./schema";

const router = new Router();

router.post(
  "classification.info",
  auth(),
  validate(T.ClassificationInfoSchema),
  async (ctx: APIContext<T.ClassificationInfoReq>) => {
    const { documentId } = ctx.input.body;
    const { user } = ctx.state.auth;

    const document = await Document.findByPk(documentId, { userId: user.id });
    authorize(user, "read", document);

    const classification = await DocumentClassification.findOne({
      where: { documentId },
    });

    ctx.body = {
      data: classification
        ? {
            id: classification.id,
            documentId: classification.documentId,
            level: classification.level,
            createdById: classification.createdById,
            createdAt: classification.createdAt,
            updatedAt: classification.updatedAt,
          }
        : null,
    };
  }
);

router.post(
  "classification.update",
  auth(),
  validate(T.ClassificationUpdateSchema),
  async (ctx: APIContext<T.ClassificationUpdateReq>) => {
    const { documentId, level } = ctx.input.body;
    const { user } = ctx.state.auth;

    const document = await Document.findByPk(documentId, { userId: user.id });
    authorize(user, "update", document);

    const [classification] = await DocumentClassification.findOrCreate({
      where: { documentId },
      defaults: {
        documentId,
        level,
        createdById: user.id,
      },
    });

    if (classification.level !== level) {
      classification.level = level;
      await classification.save();
    }

    ctx.body = {
      data: {
        id: classification.id,
        documentId: classification.documentId,
        level: classification.level,
        createdById: classification.createdById,
        createdAt: classification.createdAt,
        updatedAt: classification.updatedAt,
      },
    };
  }
);

router.post(
  "classification.delete",
  auth(),
  validate(T.ClassificationDeleteSchema),
  async (ctx: APIContext<T.ClassificationDeleteReq>) => {
    const { documentId } = ctx.input.body;
    const { user } = ctx.state.auth;

    const document = await Document.findByPk(documentId, { userId: user.id });
    authorize(user, "update", document);

    await DocumentClassification.destroy({
      where: { documentId },
    });

    ctx.body = {
      success: true,
    };
  }
);

export default router;
