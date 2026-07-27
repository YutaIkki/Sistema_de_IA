import { QueryInterface } from "sequelize";

const defaultBusinessHours = JSON.stringify({
  "0": { enabled: false, start: "08:00", end: "18:00" }, // Domingo
  "1": { enabled: true, start: "08:00", end: "18:00" }, // Segunda
  "2": { enabled: true, start: "08:00", end: "18:00" }, // Terca
  "3": { enabled: true, start: "08:00", end: "18:00" }, // Quarta
  "4": { enabled: true, start: "08:00", end: "18:00" }, // Quinta
  "5": { enabled: true, start: "08:00", end: "18:00" }, // Sexta
  "6": { enabled: false, start: "08:00", end: "18:00" } // Sabado
});

module.exports = {
  up: (queryInterface: QueryInterface) => {
    return queryInterface.bulkInsert(
      "Settings",
      [
        {
          key: "ignoreGroupMessages",
          value: "disabled",
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          key: "businessHoursEnabled",
          value: "disabled",
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          key: "businessHours",
          value: defaultBusinessHours,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          key: "outOfHoursMessage",
          value:
            "Ola! No momento estamos fora do horario de atendimento. Retornaremos assim que possivel.",
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ],
      {}
    );
  },

  down: (queryInterface: QueryInterface) => {
    return queryInterface.bulkDelete("Settings", {
      key: [
        "ignoreGroupMessages",
        "businessHoursEnabled",
        "businessHours",
        "outOfHoursMessage"
      ]
    });
  }
};
