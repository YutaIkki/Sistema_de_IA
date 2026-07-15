import React, { useState } from "react";
import { makeStyles, Typography, Box, Select, MenuItem, Paper, Grid } from "@material-ui/core";

const useStyles = makeStyles((theme) => ({
  root: {
    padding: theme.spacing(3),
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: theme.spacing(3),
  },
  selectControl: {
    minWidth: 150,
  },
  tableContainer: {
    backgroundColor: theme.palette.background.paper,
    border: `1px solid ${theme.palette.divider}`,
    borderRadius: "12px",
    overflow: "hidden",
  },
  row: {
    display: "flex",
    borderBottom: `1px solid ${theme.palette.divider}`,
    "&:last-child": {
      borderBottom: "none",
    },
  },
  colBank: {
    width: "25%",
    padding: theme.spacing(2),
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
  },
  colChart: {
    width: "45%",
    padding: theme.spacing(2),
    display: "flex",
    alignItems: "center",
    borderRight: `1px solid ${theme.palette.divider}`,
  },
  colStats: {
    width: "10%",
    padding: theme.spacing(2),
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
  },
  headerRow: {
    backgroundColor: theme.palette.type === "dark" ? "rgba(255,255,255,0.05)" : "#f9fafb",
    color: theme.palette.text.secondary,
    fontWeight: "bold",
    fontSize: "0.75rem",
    textTransform: "uppercase",
  },
  bankName: {
    fontWeight: "bold",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  statusBadge: {
    fontSize: "0.65rem",
    padding: "2px 6px",
    borderRadius: "4px",
    fontWeight: "bold",
  },
  statusOperational: {
    backgroundColor: "rgba(76, 175, 80, 0.1)",
    color: "#4caf50",
  },
  statusInstavel: {
    backgroundColor: "rgba(255, 152, 0, 0.1)",
    color: "#ff9800",
  },
  chartContainer: {
    display: "flex",
    height: "24px",
    width: "100%",
    gap: "2px",
    alignItems: "center",
  },
  chartBar: {
    flex: 1,
    height: "100%",
    borderRadius: "2px",
  },
  barGreen: { backgroundColor: "#4caf50" },
  barOrange: { backgroundColor: "#ff9800" },
  barGray: { backgroundColor: theme.palette.divider },
}));

// Mock data generator for the bars
const generateBars = (status) => {
  const bars = [];
  for (let i = 0; i < 60; i++) {
    if (status === "operacional") {
      bars.push(Math.random() > 0.95 ? "orange" : "green");
    } else if (status === "instavel") {
      bars.push(Math.random() > 0.6 ? "orange" : "green");
    } else {
      bars.push("gray");
    }
  }
  return bars;
};

const mockData = [
  { id: 1, name: "Facta", status: "instavel", approved: "8.67%", paid: "11.39%", time: "303.06s", bars: generateBars("instavel") },
  { id: 2, name: "CredSpot", status: "operacional", approved: "8.12%", paid: "1.72%", time: "359.17s", bars: generateBars("operacional") },
  { id: 3, name: "C6", status: "operacional", approved: "7.83%", paid: "16.69%", time: "157.79s", bars: generateBars("operacional") },
  { id: 4, name: "Mercantil API", status: "instavel", approved: "5.03%", paid: "0%", time: "245.34s", bars: generateBars("instavel") },
  { id: 5, name: "Happy", status: "operacional", approved: "4.96%", paid: "0%", time: "28.37s", bars: generateBars("operacional") },
  { id: 6, name: "3RN Capital", status: "operacional", approved: "3.89%", paid: "0%", time: "41.38s", bars: generateBars("operacional") },
];

const BankStatusTab = ({ banks }) => {
  const classes = useStyles();
  const [timeRange, setTimeRange] = useState("3h");

  // In the future, real data will be mapped here using the 'banks' prop
  // For now, we use mock statistics for the real banks because the AI is not generating real stats yet
  const displayData = banks && banks.length > 0 
    ? banks.map((b, i) => {
        const mock = mockData[i % mockData.length];
        return {
          ...mock, // Mock statistics (bars, %, time)
          name: b.name, // Real bank name
          id: b.id, // Real bank id
          status: b.enabled ? 'operacional' : 'instavel' // Base status on enabled state for now
        };
      })
    : [];

  return (
    <div className={classes.root}>
      <Typography variant="body2" color="textSecondary" style={{ marginBottom: "24px" }}>
        Erros atualizam a cada minuto. Conversão e tempo são das últimas 24h. Bancos com pouca amostra nas 24h exibem "Dados insuficientes" no lugar de operacional.
      </Typography>

      <div className={classes.tableContainer}>
        {/* Table Header */}
        <div className={`${classes.row} ${classes.headerRow}`}>
          <div className={classes.colBank}>Banco</div>
          <div className={classes.colChart}>
            Erros (Últimas {timeRange === '3h' ? '3 horas' : '24 horas'})
            <Select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className={classes.selectControl}
              style={{ marginLeft: "auto", fontSize: "0.75rem", height: "24px" }}
              disableUnderline
            >
              <MenuItem value="30m">Últimos 30 min</MenuItem>
              <MenuItem value="1h">Última 1 hora</MenuItem>
              <MenuItem value="3h">Últimas 3 horas</MenuItem>
            </Select>
          </div>
          <div className={classes.colStats}>Simulações<br/>Aprovadas</div>
          <div className={classes.colStats}>Ofertas →<br/>Pagos</div>
          <div className={classes.colStats}>Tempo Médio<br/>de Simulação</div>
        </div>

        {/* Table Body */}
        {displayData.length === 0 ? (
          <div style={{ padding: "32px", textAlign: "center", color: "#666" }}>
            <Typography variant="body1">Nenhum banco configurado para este produto.</Typography>
            <Typography variant="body2" color="textSecondary">Adicione bancos na aba "Bancos" para visualizar as métricas.</Typography>
          </div>
        ) : (
          displayData.map((row) => (
            <div className={classes.row} key={row.id}>
              <div className={classes.colBank}>
                <Typography className={classes.bankName}>
                  {row.name}
                  <span className={`${classes.statusBadge} ${row.status === 'operacional' ? classes.statusOperational : classes.statusInstavel}`}>
                    {row.status === 'operacional' ? 'Operacional' : 'Instável'}
                  </span>
                </Typography>
              </div>
              <div className={classes.colChart}>
                <div className={classes.chartContainer}>
                  {row.bars.map((color, idx) => (
                    <div
                      key={idx}
                      className={`${classes.chartBar} ${color === 'green' ? classes.barGreen : color === 'orange' ? classes.barOrange : classes.barGray}`}
                    />
                  ))}
                </div>
              </div>
              <div className={classes.colStats}>
                <Typography variant="body2" style={{ fontWeight: 'bold' }}>{row.approved}</Typography>
              </div>
              <div className={classes.colStats}>
                <Typography variant="body2" style={{ fontWeight: 'bold' }}>{row.paid}</Typography>
              </div>
              <div className={classes.colStats}>
                <Typography variant="body2" style={{ fontWeight: 'bold' }}>{row.time}</Typography>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default BankStatusTab;
