import type { InferAttributes, InferCreationAttributes } from "sequelize";
import { DataType, Column, ForeignKey, BelongsTo, Table } from "sequelize-typescript";
import Document from "@server/models/Document";
import User from "@server/models/User";
import IdModel from "@server/models/base/IdModel";
import Fix from "@server/models/decorators/Fix";
import { ClassificationLevel } from "../../shared/types";

@Table({
  tableName: "document_classifications",
  modelName: "document_classification",
})
@Fix
class DocumentClassification extends IdModel<
  InferAttributes<DocumentClassification>,
  Partial<InferCreationAttributes<DocumentClassification>>
> {
  @Column(DataType.ENUM(...Object.values(ClassificationLevel)))
  level: ClassificationLevel;

  // associations

  @BelongsTo(() => Document, "documentId")
  document: Document;

  @ForeignKey(() => Document)
  @Column(DataType.UUID)
  documentId: string;

  @BelongsTo(() => User, "createdById")
  createdBy: User;

  @ForeignKey(() => User)
  @Column(DataType.UUID)
  createdById: string;
}

export default DocumentClassification;
