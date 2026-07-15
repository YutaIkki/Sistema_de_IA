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
import Ticket from "./Ticket";

@Table
class AIConversationState extends Model<AIConversationState> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => Ticket)
  @Column({ unique: true })
  ticketId: number;

  @BelongsTo(() => Ticket)
  ticket: Ticket;

  @Column
  phase: string;

  @Column
  clientCpf: string;

  @Column
  clientName: string;

  @Column
  clientBirthDate: string;

  @Column
  productType: string;

  @Column(DataType.TEXT)
  bankResults: string;

  @Column({ defaultValue: 0 })
  messageCount: number;

  @Column(DataType.DATE)
  startedAt: Date;

  @Column(DataType.DATE)
  lastMessageAt: Date;

  @Column(DataType.TEXT)
  conversationHistory: string;

  @Column({ defaultValue: "active" })
  status: string;

  @Column
  transferReason: string;

  @Column({ defaultValue: 0 })
  inputTokens: number;

  @Column({ defaultValue: 0 })
  outputTokens: number;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default AIConversationState;
