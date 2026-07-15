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
import Queue from "./Queue";

@Table
class AIConfig extends Model<AIConfig> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Column({ defaultValue: false })
  enabled: boolean;

  @Column(DataType.TEXT)
  apiKey: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    defaultValue: ""
  })
  openaiApiKey: string;

  @Column({ defaultValue: "claude-3-5-sonnet-20240620" })
  model: string;

  @Column(DataType.FLOAT({ decimals: 1 }))
  temperature: number;

  @Column(DataType.TEXT)
  systemPrompt: string;

  @Column({ defaultValue: 20 })
  maxMessagesBeforeTransfer: number;

  @Column(DataType.TEXT)
  firstMessageModel: string;

  @Column({ defaultValue: 30 })
  maxMinutesBeforeTransfer: number;

  @ForeignKey(() => Queue)
  @Column
  transferQueueId: number;

  @BelongsTo(() => Queue)
  transferQueue: Queue;

  @Column(DataType.TEXT)
  transferMessage: string;

  @Column(DataType.TEXT)
  humanRequestKeywords: string;

  @Column(DataType.TEXT)
  greetingMessage: string;

  @Column({ type: DataType.INTEGER, defaultValue: 10 })
  maxBankSwitchTime: number;

  @Column({ type: DataType.INTEGER, defaultValue: 30 })
  maxAuthWaitTime: number;

  @Column({ defaultValue: 0 })
  responseDelaySeconds: number;

  @Column
  lemittiUrl?: string;

  @Column
  lemittiEmail?: string;

  @Column
  lemittiPassword?: string;

  @Column
  companyName?: string;

  @Column
  website?: string;

  @Column
  cnpj?: string;

  @Column
  yearsInBusiness?: string;

  @Column
  state?: string;

  @Column
  city?: string;

  @Column
  assistantName?: string;

  @Column({ defaultValue: true })
  dailyNotifications: boolean;

  @Column({ defaultValue: true })
  saleNotifications: boolean;

  @Column
  adminNotificationNumber?: string;

  @Column
  overflowNumber?: string;

  @Column({ defaultValue: false })
  leadQualificationEnabled: boolean;

  @Column({ defaultValue: false })
  leadQualificationFollowUp: boolean;

  @Column(DataType.TEXT)
  leadQualificationMessage?: string;

  @Column(DataType.TEXT)
  paymentSuccessMessage?: string;

  @Column({ defaultValue: true })
  cardShowCompanyName: boolean;

  @Column({ defaultValue: false })
  cardCustomLogo: boolean;

  @Column(DataType.TEXT)
  cardLogoUrl?: string;

  @Column({ defaultValue: "Simulação de sua proposta" })
  cardTitle: string;

  @Column({ defaultValue: "Condições da proposta" })
  cardSubtitle: string;

  @Column({ defaultValue: "VALOR SIMULADO" })
  cardBadgeLabel: string;

  @Column({ defaultValue: true })
  cardShowIndicators: boolean;

  @Column({ defaultValue: "Simulação disponível" })
  cardIndicator1?: string;

  @Column({ defaultValue: "Carência de 2 meses" })
  cardIndicator2?: string;

  @Column({ defaultValue: "Valor liberado imediatamente" })
  cardIndicator3?: string;

  @Column({ defaultValue: "Condições com transparência" })
  cardCtaTitle?: string;

  @Column({ defaultValue: "Valores da simulação" })
  cardCtaSubtitle?: string;

  @Column({ defaultValue: "Proposta liberada por tempo limitado." })
  cardCtaTextBelow?: string;

  @Column({ defaultValue: "Condição personalizada para este atendimento" })
  cardFooterText?: string;

  @Column({ defaultValue: true })
  cardShowValidUntil?: boolean;

  @Column({ defaultValue: true })
  cardShowGeneratedAt?: boolean;

  @Column({ defaultValue: 1 })
  cardValidDays?: number;

  @Column({ defaultValue: 0 })
  totalInputTokens: number;

  @Column({ defaultValue: 0 })
  totalOutputTokens: number;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default AIConfig;
