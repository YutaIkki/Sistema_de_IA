import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  PrimaryKey,
  AutoIncrement,
  DataType
} from "sequelize-typescript";

@Table
class AIBankScraperConfig extends Model<AIBankScraperConfig> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Column(DataType.TEXT)
  loginUrl: string;

  @Column
  username: string;

  @Column(DataType.TEXT)
  password: string;

  @Column
  consultaFgtsPath: string;

  @Column
  consultaCltPath: string;

  @Column({ defaultValue: true })
  isActive: boolean;

  @Column(DataType.TEXT)
  sessionCookies: string;

  @Column(DataType.DATE)
  lastLoginAt: Date;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default AIBankScraperConfig;
