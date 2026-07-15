import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  PrimaryKey,
  AutoIncrement,
  DataType,
  ForeignKey,
  BelongsTo
} from "sequelize-typescript";
import AIProduct from "./AIProduct";

@Table
class AIBank extends Model<AIBank> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Column
  name: string;

  @ForeignKey(() => AIProduct)
  @Column
  productId: number;

  @BelongsTo(() => AIProduct)
  product: AIProduct;

  @Column({ defaultValue: false })
  enabled: boolean;

  @Column({ defaultValue: 0 })
  order: number;

  @Column(DataType.TEXT)
  get credentials(): any {
    const rawValue = this.getDataValue("credentials" as any);
    return rawValue ? JSON.parse(rawValue) : {};
  }

  set credentials(value: any) {
    this.setDataValue("credentials" as any, JSON.stringify(value));
  }

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default AIBank;
