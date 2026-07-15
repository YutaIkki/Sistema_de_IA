import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  PrimaryKey,
  AutoIncrement,
  DataType,
  HasMany
} from "sequelize-typescript";
import AIBank from "./AIBank";

@Table
class AIProduct extends Model<AIProduct> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Column
  name: string;

  @Column({ defaultValue: false })
  enabled: boolean;

  @Column({ defaultValue: 0 })
  order: number;

  @Column(DataType.TEXT)
  firstMessageModel: string;

  @Column({ type: DataType.INTEGER, defaultValue: 10 })
  maxBankSwitchTime: number;

  @Column({ type: DataType.INTEGER, defaultValue: 30 })
  maxAuthWaitTime: number;

  @HasMany(() => AIBank)
  banks: AIBank[];

  @Column(DataType.JSON)
  handoverRules: any;

  @Column(DataType.JSON)
  followUpRules: any;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default AIProduct;
