import React, { useState, useEffect } from "react";
import {
  makeStyles,
  Typography,
  Box,
  Checkbox,
  FormControlLabel,
  Button,
  Grid,
  Tooltip,
  IconButton,
  Select,
  MenuItem,
  Switch,
  TextField,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions
} from "@material-ui/core";
import HelpOutlineIcon from "@material-ui/icons/HelpOutline";
import CloseIcon from "@material-ui/icons/Close";
import DragIndicatorIcon from "@material-ui/icons/DragIndicator";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";

const generateId = () => Math.random().toString(36).substr(2, 9);

const useStyles = makeStyles((theme) => ({
  root: {
    padding: theme.spacing(3),
    color: theme.palette.text.primary,
    minHeight: "100%",
  },
  headerBox: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    border: `1px solid ${theme.palette.divider}`,
    borderRadius: "12px",
    padding: theme.spacing(2, 3),
    marginBottom: theme.spacing(4),
  },
  sectionTitle: {
    fontWeight: "bold",
    fontSize: "0.85rem",
    color: theme.palette.text.secondary,
    marginBottom: theme.spacing(1.5),
    marginTop: theme.spacing(3),
  },
  alwaysActiveBadge: {
    fontSize: "0.6rem",
    backgroundColor: theme.palette.action.hover,
    color: theme.palette.text.secondary,
    padding: "2px 6px",
    borderRadius: "10px",
    marginLeft: "8px",
  },
  checkboxLabel: {
    fontSize: "0.85rem",
    color: theme.palette.text.primary,
  },
  iconButton: {
    padding: 4,
    marginLeft: 4,
    "& svg": {
      fontSize: "1rem",
      color: theme.palette.text.secondary,
    }
  },
  followUpCard: {
    backgroundColor: theme.palette.action.hover,
    border: `1px solid ${theme.palette.divider}`,
    borderRadius: "8px",
    padding: theme.spacing(2),
    marginBottom: theme.spacing(2),
  },
  followUpHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: theme.spacing(2),
  },
  removeButton: {
    backgroundColor: "#e74c3c",
    color: "#fff",
    padding: "2px",
    width: "22px",
    height: "22px",
    borderRadius: "6px",
    transition: "all 0.2s ease-in-out",
    "&:hover": {
      backgroundColor: "#c0392b",
      transform: "scale(1.05)",
    },
    "& svg": {
      fontSize: "0.9rem",
    }
  },
  followUpAddButton: {
    width: "100%",
    border: `1px dashed ${theme.palette.divider}`,
    borderRadius: "8px",
    padding: theme.spacing(1),
    textAlign: "center",
    cursor: "pointer",
    backgroundColor: "transparent",
    color: theme.palette.text.secondary,
    "&:hover": {
      backgroundColor: theme.palette.type === "dark" ? "#2a2a2a" : "#eeeeee",
    }
  },
  inputLabel: {
    fontSize: "0.7rem",
    textTransform: "uppercase",
    color: theme.palette.text.secondary,
    marginBottom: "4px",
    display: "block",
  },
  selectField: {
    backgroundColor: "transparent",
    fontSize: "0.8rem",
  },
  menuItem: {
    fontSize: "0.8rem",
  }
}));

const HandoverRulesTab = ({ productData, setProductData, onSave }) => {
  const classes = useStyles();

  // Initialize handover rules from productData if it exists, otherwise empty object
  const [rules, setRules] = useState({
    solicitacaoCliente: true,
    produtoDesabilitado: true,
    limiteIteracoes: true,
    simulacaoSucesso: false,
    falhaSimulacao: false,
    saldoInsuficiente: false,
    rejeitadoOferta: false,
    aposDigitacao: false,
    erroDigitacao: true, // Default to true based on image
    dificuldadeAssinatura: true,
    insatisfacaoCliente: true,
    ticketAlto: true,
    objecaoCliente: true,
    dificuldadeDetectada: true,
  });

  const [followUpRules, setFollowUpRules] = useState({
    antes_coleta: [],
    durante_simulacao: [],
    ofertado: [],
    proposta_enviada: [],
  });

  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => {
    if (productData.handoverRules) {
      setRules((prev) => ({ ...prev, ...productData.handoverRules }));
    }
    if (productData.followUpRules) {
      const patchedRules = { ...productData.followUpRules };
      Object.keys(patchedRules).forEach(key => {
        patchedRules[key] = (patchedRules[key] || []).map(item => ({ ...item, id: item.id || generateId() }));
      });
      setFollowUpRules(patchedRules);
    }
  }, [productData]);

  const handleFollowUpChange = (stage, index, field, value) => {
    const newRules = { ...followUpRules };
    newRules[stage][index][field] = value;
    setFollowUpRules(newRules);
    setProductData({ ...productData, followUpRules: newRules });
  };

  const handleAddFollowUp = (stage) => {
    const newRules = { ...followUpRules };
    newRules[stage].push({
      id: generateId(),
      type: "Tempo",
      time: "5 min",
      action: "Derivar Humano",
      hasComplement: false,
      complementText: "",
    });
    setFollowUpRules(newRules);
    setProductData({ ...productData, followUpRules: newRules });
  };

  const confirmRemoveFollowUp = (stage, index) => {
    setDeleteConfirm({ stage, index });
  };

  const handleRemoveFollowUp = () => {
    if (!deleteConfirm) return;
    const { stage, index } = deleteConfirm;
    const newRules = { ...followUpRules };
    newRules[stage].splice(index, 1);
    setFollowUpRules(newRules);
    setProductData({ ...productData, followUpRules: newRules });
    setDeleteConfirm(null);
  };

  const onDragEnd = (result) => {
    if (!result.destination) return;
    
    const sourceStage = result.source.droppableId;
    const destStage = result.destination.droppableId;
    
    const newRules = { ...followUpRules };
    
    if (sourceStage === destStage) {
      const items = Array.from(newRules[sourceStage]);
      const [reorderedItem] = items.splice(result.source.index, 1);
      items.splice(result.destination.index, 0, reorderedItem);
      newRules[sourceStage] = items;
    } else {
      const sourceItems = Array.from(newRules[sourceStage]);
      const destItems = Array.from(newRules[destStage]);
      const [movedItem] = sourceItems.splice(result.source.index, 1);
      destItems.splice(result.destination.index, 0, movedItem);
      newRules[sourceStage] = sourceItems;
      newRules[destStage] = destItems;
    }
    
    setFollowUpRules(newRules);
    setProductData({ ...productData, followUpRules: newRules });
  };

  const handleChange = (field) => (e) => {
    const newRules = { ...rules, [field]: e.target.checked };
    setRules(newRules);
    setProductData({ ...productData, handoverRules: newRules });
  };

  const renderCheckbox = (field, label, alwaysActiveBadge = false, tooltipText = "") => (
    <Box display="flex" alignItems="center">
      <FormControlLabel
        control={
          <Checkbox
            checked={rules[field] || false}
            onChange={handleChange(field)}
            color="primary"
            size="small"
          />
        }
        label={<span className={classes.checkboxLabel}>{label}</span>}
      />
      {alwaysActiveBadge && (
        <span className={classes.alwaysActiveBadge}>sempre ativo</span>
      )}
      {tooltipText && (
        <Tooltip title={tooltipText} placement="top">
          <IconButton className={classes.iconButton}>
            <HelpOutlineIcon />
          </IconButton>
        </Tooltip>
      )}
    </Box>
  );

  const renderFollowUpStage = (stageKey, title) => {
    const stageItems = followUpRules[stageKey] || [];
    return (
      <Box mb={4}>
        <Typography variant="subtitle1" style={{ fontWeight: "bold", marginBottom: 16 }}>
          {title}
        </Typography>
        <Droppable droppableId={stageKey}>
          {(provided) => (
            <div {...provided.droppableProps} ref={provided.innerRef}>
              {stageItems.length === 0 ? (
                <Box className={classes.followUpAddButton} style={{ marginBottom: 16 }} onClick={() => handleAddFollowUp(stageKey)}>
                  <Typography variant="body2" color="textSecondary">Nenhum follow up cadastrado para esta etapa.</Typography>
                </Box>
              ) : null}
              {stageItems.map((item, index) => (
                <Draggable key={item.id} draggableId={item.id} index={index}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      className={classes.followUpCard}
                      style={{
                        ...provided.draggableProps.style,
                        opacity: snapshot.isDragging ? 0.8 : 1,
                        boxShadow: snapshot.isDragging ? "0 4px 12px rgba(0,0,0,0.1)" : "none"
                      }}
                    >
                      <div className={classes.followUpHeader}>
                        <Box display="flex" alignItems="center" {...provided.dragHandleProps} style={{ cursor: "grab" }}>
                          <DragIndicatorIcon style={{ color: "#666", marginRight: 8 }} fontSize="small" />
                          <Typography variant="subtitle2" style={{ fontWeight: "bold" }}>
                            {index + 1}. Follow Up
                          </Typography>
                        </Box>
                        <IconButton size="small" className={classes.removeButton} onClick={() => confirmRemoveFollowUp(stageKey, index)}>
                          <CloseIcon fontSize="small" />
                        </IconButton>
                      </div>

                      <Box display="flex" alignItems="flex-end" flexWrap="wrap" style={{ gap: 12 }}>
                        <Box style={{ flex: "1 1 100px", minWidth: 100 }}>
                          <span className={classes.inputLabel}>TIPO</span>
                          <Select
                            variant="outlined"
                            size="small"
                            fullWidth
                            value={item.type}
                            onChange={(e) => handleFollowUpChange(stageKey, index, "type", e.target.value)}
                            className={classes.selectField}
                            style={{ height: 36 }}
                          >
                            <MenuItem className={classes.menuItem} value="Tempo">Tempo</MenuItem>
                            <MenuItem className={classes.menuItem} value="fim de janela">fim de janela</MenuItem>
                          </Select>
                        </Box>
                        <Box style={{ flex: "1 1 100px", minWidth: 100 }}>
                          <span className={classes.inputLabel}>TEMPO</span>
                          <Select
                            variant="outlined"
                            size="small"
                            fullWidth
                            value={item.time}
                            onChange={(e) => handleFollowUpChange(stageKey, index, "time", e.target.value)}
                            className={classes.selectField}
                            style={{ height: 36 }}
                          >
                            <MenuItem className={classes.menuItem} value="5 min">5 min</MenuItem>
                            <MenuItem className={classes.menuItem} value="10 min">10 min</MenuItem>
                            <MenuItem className={classes.menuItem} value="15 min">15 min</MenuItem>
                            <MenuItem className={classes.menuItem} value="30 min">30 min</MenuItem>
                            <MenuItem className={classes.menuItem} value="1 hora">1 hora</MenuItem>
                            <MenuItem className={classes.menuItem} value="2 horas">2 horas</MenuItem>
                            <MenuItem className={classes.menuItem} value="4 horas">4 horas</MenuItem>
                            <MenuItem className={classes.menuItem} value="8 horas">8 horas</MenuItem>
                            <MenuItem className={classes.menuItem} value="1 dia">1 dia</MenuItem>
                            <MenuItem className={classes.menuItem} value="2 dias">2 dias</MenuItem>
                          </Select>
                        </Box>
                        <Box style={{ flex: "1.5 1 140px", minWidth: 140 }}>
                          <span className={classes.inputLabel}>AÇÃO</span>
                          <Select
                            variant="outlined"
                            size="small"
                            fullWidth
                            value={item.action}
                            onChange={(e) => handleFollowUpChange(stageKey, index, "action", e.target.value)}
                            className={classes.selectField}
                            style={{ height: 36 }}
                          >
                            <MenuItem className={classes.menuItem} value="Derivar Humano">Derivar Humano</MenuItem>
                            <MenuItem className={classes.menuItem} value="Oferta Melhor">Oferta Melhor</MenuItem>
                          </Select>
                        </Box>
                        <Box pb={0.5} style={{ flex: "1 1 auto" }}>
                          <FormControlLabel
                            control={
                              <Switch
                                size="small"
                                color="primary"
                                checked={item.hasComplement}
                                onChange={(e) => handleFollowUpChange(stageKey, index, "hasComplement", e.target.checked)}
                              />
                            }
                            label={<span style={{ fontSize: "0.75rem", color: "#888", whiteSpace: "nowrap" }}>Complemento para IA</span>}
                            labelPlacement="end"
                            style={{ margin: 0, marginLeft: 8 }}
                          />
                        </Box>
                      </Box>

                      {item.hasComplement && (
                        <Box mt={2}>
                          <span className={classes.inputLabel}>COMPLEMENTO PARA IA</span>
                          <Typography variant="caption" color="textSecondary" style={{ display: "block", marginBottom: 8 }}>
                            Pequena instrução extra para seus follow ups da IA.
                          </Typography>
                          <TextField
                            variant="outlined"
                            size="small"
                            fullWidth
                            value={item.complementText}
                            onChange={(e) => handleFollowUpChange(stageKey, index, "complementText", e.target.value)}
                            placeholder="Ex: Ficar à disposição caso queira retomar a simulação..."
                            InputProps={{ style: { fontSize: "0.8rem" } }}
                          />
                        </Box>
                      )}
                    </div>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
              
              <div className={classes.followUpAddButton} onClick={() => handleAddFollowUp(stageKey)}>
                +
              </div>
            </div>
          )}
        </Droppable>
      </Box>
    );
  };

  return (
    <div className={classes.root}>
      <div className={classes.headerBox}>
        <div>
          <Typography variant="subtitle1" style={{ fontWeight: "bold" }}>
            Follow-up personalizado
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Configurações personalizadas por etapa. Altere com cuidado.
          </Typography>
        </div>
      </div>

      <Typography variant="subtitle1" style={{ fontWeight: "bold" }}>
        Derivação para humano
      </Typography>
      <Typography variant="body2" color="textSecondary" style={{ marginBottom: 16 }}>
        Marque em quais momentos encaminhar para atendente durante o fluxo.
      </Typography>

      {/* Sempre ativos */}
      <Typography className={classes.sectionTitle}>Sempre ativos</Typography>
      <Grid container spacing={2}>
        <Grid item xs={12} sm={4}>
          {renderCheckbox("solicitacaoCliente", "Solicitação do cliente", true, "O cliente informa que gostaria de falar com um atendente humano.")}
        </Grid>
        <Grid item xs={12} sm={4}>
          {renderCheckbox("produtoDesabilitado", "Produto desabilitado", true, "O produto que o cliente procura não está habilitado na sua conta.")}
        </Grid>
        <Grid item xs={12} sm={4}>
          {renderCheckbox("limiteIteracoes", "Limite de iterações atingido", true, "A conversa atingiu o número máximo de interações da IA sem conclusão.")}
        </Grid>
      </Grid>

      {/* Simulação */}
      <Typography className={classes.sectionTitle}>Simulação</Typography>
      <Grid container spacing={2}>
        <Grid item xs={12} sm={4}>
          {renderCheckbox("simulacaoSucesso", "Simulação com sucesso")}
          {renderCheckbox("rejeitadoOferta", "Rejeitado com possibilidade de oferta")}
        </Grid>
        <Grid item xs={12} sm={4}>
          {renderCheckbox("falhaSimulacao", "Falha de simulação")}
        </Grid>
        <Grid item xs={12} sm={4}>
          {renderCheckbox("saldoInsuficiente", "Saldo insuficiente ou não elegível")}
        </Grid>
      </Grid>

      {/* Proposta e digitação */}
      <Typography className={classes.sectionTitle}>Proposta e digitação</Typography>
      <Grid container spacing={2}>
        <Grid item xs={12} sm={4}>
          {renderCheckbox("aposDigitacao", "Após digitação da proposta")}
        </Grid>
        <Grid item xs={12} sm={4}>
          {renderCheckbox("erroDigitacao", "Erro na digitação")}
        </Grid>
      </Grid>

      {/* Assinatura */}
      <Typography className={classes.sectionTitle}>Assinatura</Typography>
      <Grid container spacing={2}>
        <Grid item xs={12} sm={4}>
          {renderCheckbox("dificuldadeAssinatura", "Dificuldade na assinatura")}
        </Grid>
      </Grid>

      {/* Cliente e exceções */}
      <Typography className={classes.sectionTitle}>Cliente e exceções</Typography>
      <Grid container spacing={2}>
        <Grid item xs={12} sm={4}>
          {renderCheckbox("insatisfacaoCliente", "Insatisfação do cliente")}
          {renderCheckbox("dificuldadeDetectada", "Dificuldade detectada pelo sistema")}
        </Grid>
        <Grid item xs={12} sm={4}>
          {renderCheckbox("ticketAlto", "Ticket alto")}
        </Grid>
        <Grid item xs={12} sm={4}>
          {renderCheckbox("objecaoCliente", "Objeção do cliente")}
        </Grid>
      </Grid>

      <Box mt={6} mb={4}>
        <Divider />
      </Box>

      <Typography variant="h6" style={{ fontWeight: "bold", marginBottom: 8 }}>
        Follow-ups
      </Typography>
      <Typography variant="body2" color="textSecondary" style={{ marginBottom: 24 }}>
        Configure múltiplos follow-ups personalizados para diferentes estágios do funil do cliente.
      </Typography>

      <DragDropContext onDragEnd={onDragEnd}>
        <Grid container spacing={4}>
          <Grid item xs={12} md={6}>
            {renderFollowUpStage("antes_coleta", "Antes ou durante a coleta de dados")}
          </Grid>
          <Grid item xs={12} md={6}>
            {renderFollowUpStage("durante_simulacao", "Durante a Autorização/Simulação")}
          </Grid>
          <Grid item xs={12} md={6}>
            {renderFollowUpStage("ofertado", "Ofertado")}
          </Grid>
          <Grid item xs={12} md={6}>
            {renderFollowUpStage("proposta_enviada", "Proposta enviada")}
          </Grid>
        </Grid>
      </DragDropContext>

      <Box mt={4} display="flex" justifyContent="flex-end">
        <Button variant="contained" color="primary" onClick={onSave}>
          Salvar
        </Button>
      </Box>

      <Dialog
        open={Boolean(deleteConfirm)}
        onClose={() => setDeleteConfirm(null)}
      >
        <DialogTitle>Excluir Follow-up</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Tem certeza de que deseja excluir este follow-up? Esta ação não poderá ser desfeita.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteConfirm(null)} color="primary">
            Cancelar
          </Button>
          <Button onClick={handleRemoveFollowUp} style={{ color: "#d32f2f" }} autoFocus>
            Excluir
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default HandoverRulesTab;
