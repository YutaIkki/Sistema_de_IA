import Setting from "../models/Setting";
import { logger } from "../utils/logger";

interface DaySchedule {
  enabled: boolean;
  start: string; // "HH:mm"
  end: string; // "HH:mm"
}

type WeekSchedule = Record<string, DaySchedule>;

const TIMEZONE = "America/Sao_Paulo";

const getSettingValue = async (key: string): Promise<string | null> => {
  const setting = await Setting.findOne({ where: { key } });
  return setting ? setting.value : null;
};

// Retorna { weekday: 0-6, minutes: minutos desde meia-noite } no fuso do Brasil
const getBrazilNow = (): { weekday: number; minutes: number } => {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: TIMEZONE,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  });

  const parts = formatter.formatToParts(new Date());
  const map: Record<string, string> = {};
  parts.forEach(p => {
    map[p.type] = p.value;
  });

  const weekdayMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6
  };

  const weekday = weekdayMap[map.weekday] ?? new Date().getDay();
  let hour = parseInt(map.hour, 10);
  if (hour === 24) hour = 0; // alguns ambientes retornam "24" para meia-noite
  const minute = parseInt(map.minute, 10);

  return { weekday, minutes: hour * 60 + minute };
};

const toMinutes = (time: string): number | null => {
  const match = /^(\d{1,2}):(\d{2})$/.exec((time || "").trim());
  if (!match) return null;
  const h = parseInt(match[1], 10);
  const m = parseInt(match[2], 10);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  return h * 60 + m;
};

// true = dentro do horario de atendimento (ou recurso desligado)
export const isWithinBusinessHours = async (): Promise<boolean> => {
  try {
    const enabled = await getSettingValue("businessHoursEnabled");
    if (enabled !== "enabled") {
      // recurso desligado => sempre "aberto"
      return true;
    }

    const raw = await getSettingValue("businessHours");
    if (!raw) return true;

    let schedule: WeekSchedule;
    try {
      schedule = JSON.parse(raw);
    } catch {
      logger.warn("businessHours: JSON invalido, assumindo aberto");
      return true;
    }

    const { weekday, minutes } = getBrazilNow();
    const day = schedule[String(weekday)];

    if (!day || !day.enabled) return false;

    const start = toMinutes(day.start);
    const end = toMinutes(day.end);
    if (start === null || end === null) return true;

    return minutes >= start && minutes < end;
  } catch (err) {
    logger.error({ message: "Erro ao checar horario de atendimento", err });
    // Em caso de erro, nao bloqueia o atendimento
    return true;
  }
};

export const getOutOfHoursMessage = async (): Promise<string> => {
  const msg = await getSettingValue("outOfHoursMessage");
  return msg || "";
};
