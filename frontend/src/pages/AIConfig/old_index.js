import React, { useState, useEffect, useRef } from "react";
import {
  makeStyles,
  Paper,
  Typography,
  Container,
  TextField,
  Button,
  Tabs,
  Tab,
  Box,
  Switch,
  FormControlLabel,
  InputAdornment,
  IconButton,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid
} from "@material-ui/core";
import MemoryOutlinedIcon from "@material-ui/icons/MemoryOutlined";
import Visibility from "@material-ui/icons/Visibility";
import VisibilityOff from "@material-ui/icons/VisibilityOff";
import SettingsIcon from "@material-ui/icons/Settings";
import DragIndicatorIcon from "@material-ui/icons/DragIndicator";
import HelpOutlineIcon from "@material-ui/icons/HelpOutline";
import DeleteOutlineIcon from "@material-ui/icons/DeleteOutline";
import AddIcon from "@material-ui/icons/Add";
import EditIcon from "@material-ui/icons/Edit";
import ChatBubbleOutlineIcon from "@material-ui/icons/ChatBubbleOutline";
import { toast } from "react-toastify";
import api from "../../services/api";
import toastError from "../../errors/toastError";

const useStyles = makeStyles(theme => ({
  root: {
    display: "flex",
    alignItems: "center",
    padding: theme.spacing(4, 4, 3),
    height: "100%",
    backgroundColor: theme.palette.background.default,
  },
  mainContainer: {
    height: "100%",
    display: "flex",
    flexDirection: "column",
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: theme.spacing(3),
    color: theme.palette.text.primary,
  },
  paper: {
    flexGrow: 1,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    borderRadius: 12,
    backgroundColor: theme.palette.background.paper,
  },
  tabs: {
    borderBottom: `1px solid ${theme.palette.divider}`,
  },
  tabPanel: {
    flexGrow: 1,
    overflowY: "auto",
    padding: theme.spacing(3),
  },
  splitView: {
    display: "flex",
    height: "100%",
    gap: theme.spacing(3),
  },
  banksList: {
    flex: "0 0 450px",
    borderRight: `1px solid ${theme.palette.divider}`,
    paddingRight: theme.spacing(2),
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
  },
  bankItem: {
    borderRadius: 8,
    marginBottom: 8,
    border: `1px solid ${theme.palette.divider}`,
    transition: "all 0.2s",
  },
  bankItemActive: {
    borderColor: theme.palette.primary.main,
    backgroundColor: theme.palette.type === 'dark' ? "rgba(30,152,85,0.1)" : "#f0fdf4",
  },
  bankConfigPanel: {
    flexGrow: 1,
    display: "flex",
    flexDirection: "column",
    paddingLeft: theme.spacing(1),
  },
  orderNumber: {
    width: "24px",
    height: "24px",
    borderRadius: "50%",
    backgroundColor: "rgba(33, 150, 243, 0.1)",
    color: theme.palette.primary.main,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "0.8rem",
    fontWeight: "bold",
    marginRight: theme.spacing(2),
  },
  footerConfig: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: "auto",
    paddingTop: theme.spacing(3),
  },
  footerButtons: {
    display: "flex",
    gap: theme.spacing(2),
  },
  fieldRow: {
    display: "flex",
    alignItems: "flex-start",
    gap: theme.spacing(2),
    marginBottom: theme.spacing(2),
  },
  previewContainer: {
    display: "flex",
    gap: theme.spacing(3),
    marginTop: theme.spacing(2),
    marginBottom: theme.spacing(4),
    backgroundColor: theme.palette.type === "dark" ? "#1a1a1a" : "#f5f5f5",
    padding: theme.spacing(3),
    borderRadius: 8,
    border: `1px solid ${theme.palette.divider}`,
  },
  previewEditor: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    gap: theme.spacing(2),
  },
  previewPhone: {
    width: "350px",
    borderRadius: 8,
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
    backgroundColor: "#e5ddd5",
    border: `1px solid ${theme.palette.divider}`,
  },
  previewHeader: {
    backgroundColor: "#075e54",
    color: "#fff",
    padding: theme.spacing(2),
    display: "flex",
    alignItems: "center",
    gap: theme.spacing(1),
  },
  previewBody: {
    padding: theme.spacing(2),
    flexGrow: 1,
    display: "flex",
    flexDirection: "column",
  },
  previewMessageBubble: {
    backgroundColor: "#fff",
    padding: theme.spacing(1.5),
    borderRadius: "0 8px 8px 8px",
    maxWidth: "90%",
    boxShadow: "0 1px 0.5px rgba(0,0,0,0.13)",
    fontSize: "0.9rem",
    color: "#303030",
    wordBreak: "break-word",
    whiteSpace: "pre-wrap"
  },
  characterCount: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  }
}));

function TabPanel(props) {
  const { children, value, index, className, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      className={className}
      {...other}
      style={{ height: value === index ? "100%" : 0 }}
    >
      {value === index && children}
    </div>
  );
}

const AIConfig = () => {
  const classes = useStyles();
  const [tab, setTab] = useState(0);

  // Advanced Config State (General, MultiTech, Lemitti)
  const [generalConfig, setGeneralConfig] = useState({
    enabled: false,
    apiKey: "",
    model: "claude-3-5-sonnet-20240620",
    systemPrompt: "",
    maxMessagesBeforeTransfer: 20,
    firstMessageModel: ""
  });

  const [scraperConfig, setScraperConfig] = useState({
    loginUrl: "",
    username: "",
    password: "",
  });

  const [lemittiConfig, setLemittiConfig] = useState({
    lemittiUrl: "",
    lemittiEmail: "",
    lemittiPassword: ""
  });

  // Banks Config State
  const [banks, setBanks] = useState([]);
  const [selectedBankId, setSelectedBankId] = useState(null);

  // Dynamic Fields State for the currently selected bank
  const [dynamicFields, setDynamicFields] = useState([]);
  const [editingBankName, setEditingBankName] = useState("");

  // Passwords Visibility
  const [showMultiTechPassword, setShowMultiTechPassword] = useState(false);
  const [showLemittiPassword, setShowLemittiPassword] = useState(false);
  const [visibleFields, setVisibleFields] = useState({});

  // Add Bank Modal
  const [addBankModalOpen, setAddBankModalOpen] = useState(false);
  const [newBankName, setNewBankName] = useState("");

  // Drag and Drop
  const dragItem = useRef();
  const dragOverItem = useRef();

  useEffect(() => {
    fetchConfigs();
    fetchBanks();
  }, []);

  const fetchConfigs = async () => {
    try {
      const { data: generalData } = await api.get("/ai/config");
      if (generalData) {
        setGeneralConfig(generalData);
        setLemittiConfig({
          lemittiUrl: generalData.lemittiUrl || "",
          lemittiEmail: generalData.lemittiEmail || "",
          lemittiPassword: generalData.lemittiPassword || ""
        });
      }

      const { data: scraperData } = await api.get("/ai/scraper-config");
      if (scraperData) setScraperConfig(scraperData);
    } catch (err) {
      toastError(err);
    }
  };

  const fetchBanks = async () => {
    try {
      const { data } = await api.get("/ai/banks");
      setBanks(data);
      if (data.length > 0 && !selectedBankId) {
        handleSelectBank(data[0]);
      } else if (selectedBankId) {
        const bank = data.find(b => b.id === selectedBankId);
        if (bank) handleSelectBank(bank);
      }
    } catch (err) {
      toastError(err);
    }
  };

  const handleSelectBank = (bank) => {
    setSelectedBankId(bank.id);
    setEditingBankName(bank.name);
    
    // Parse credentials into dynamic fields array
    const creds = bank.credentials || {};
    const fields = Object.keys(creds).map((key, index) => ({
      id: Date.now() + index,
      keyName: key,
      value: creds[key],
      isPassword: key.toLowerCase().includes("senha") || key.toLowerCase().includes("password") || key.toLowerCase().includes("secret") || key.toLowerCase().includes("key")
    }));
    
    // If empty, add a default empty field to help UX
    if (fields.length === 0) {
      fields.push({ id: Date.now(), keyName: "", value: "", isPassword: false });
    }
    
    setDynamicFields(fields);
    setVisibleFields({});
  };

  const handleCreateBank = async () => {
    if (!newBankName.trim()) return;
    try {
      const { data } = await api.post("/ai/banks", {
        name: newBankName,
        credentials: {},
        enabled: false,
        order: banks.length
      });
      toast.success("Banco criado com sucesso!");
      setAddBankModalOpen(false);
      setNewBankName("");
      await fetchBanks();
      handleSelectBank(data);
    } catch (err) {
      toastError(err);
    }
  };

  const handleDeleteBank = async () => {
    if (!selectedBankId) return;
    if (!window.confirm("Tem certeza que deseja excluir este banco?")) return;
    try {
      await api.delete(`/ai/banks/${selectedBankId}`);
      toast.success("Banco excluído com sucesso!");
      setSelectedBankId(null);
      fetchBanks();
    } catch (err) {
      toastError(err);
    }
  };

  const handleDragStart = (e, position) => {
    dragItem.current = position;
  };

  const handleDragEnter = (e, position) => {
    dragOverItem.current = position;
  };

  const handleDragEnd = async () => {
    if (dragItem.current === null || dragOverItem.current === null) return;
    if (dragItem.current === dragOverItem.current) return;

    const copyListItems = [...banks];
    const dragItemContent = copyListItems[dragItem.current];
    copyListItems.splice(dragItem.current, 1);
    copyListItems.splice(dragOverItem.current, 0, dragItemContent);
    
    // Update order property
    const reorderedBanks = copyListItems.map((bank, index) => ({
      ...bank,
      order: index
    }));
    
    dragItem.current = null;
    dragOverItem.current = null;
    setBanks(reorderedBanks);

    try {
      await api.post("/ai/banks/reorder", {
        banks: reorderedBanks.map(b => ({ id: b.id, order: b.order }))
      });
      toast.success("Ordem dos bancos atualizada com sucesso!");
    } catch (err) {
      toastError(err);
      fetchBanks(); // revert
    }
  };

  const handleBankToggle = async (bankId, enabled) => {
    const updatedBanks = banks.map(b => b.id === bankId ? { ...b, enabled } : b);
    setBanks(updatedBanks);
    const bank = updatedBanks.find(b => b.id === bankId);
    
    try {
      await api.put(`/ai/banks/${bankId}`, {
        enabled: bank.enabled,
        credentials: bank.credentials
      });
      toast.success(`Banco ${enabled ? 'ativado' : 'desativado'} com sucesso.`);
    } catch (err) {
      toastError(err);
      fetchBanks(); // revert on error
    }
  };

  const handleBankSave = async () => {
    const bank = banks.find(b => b.id === selectedBankId);
    if (!bank) return;

    // Convert dynamic fields back to JSON object
    const credentialsJson = {};
    dynamicFields.forEach(field => {
      if (field.keyName.trim() !== "") {
        credentialsJson[field.keyName.trim()] = field.value;
      }
    });

    try {
      await api.put(`/ai/banks/${selectedBankId}`, {
        name: editingBankName,
        enabled: bank.enabled,
        credentials: credentialsJson
      });
      toast.success(`Configurações do banco salvas com sucesso!`);
      fetchBanks();
    } catch (err) {
      toastError(err);
    }
  };

  const handleGeneralSave = async () => {
    try {
      await api.put("/ai/config", { ...generalConfig, ...lemittiConfig });
      toast.success("Configurações salvas com sucesso!");
    } catch (err) {
      toastError(err);
    }
  };

  const handleScraperSave = async () => {
    try {
      await api.put("/ai/scraper-config", scraperConfig);
      toast.success("Credenciais do Scraper salvas com sucesso!");
    } catch (err) {
      toastError(err);
    }
  };

  const handleTestLogin = async () => {
    try {
      toast.info("Testando login... Aguarde.");
      await api.post("/ai/scraper-config/test");
      toast.success("Login realizado com sucesso no Multi Tech!");
    } catch (err) {
      toastError(err);
    }
  };

  const handleAddField = () => {
    setDynamicFields([...dynamicFields, { id: Date.now(), keyName: "", value: "", isPassword: false }]);
  };

  const handleRemoveField = (id) => {
    setDynamicFields(dynamicFields.filter(f => f.id !== id));
  };

  const handleFieldChange = (id, fieldProp, value) => {
    setDynamicFields(dynamicFields.map(f => {
      if (f.id === id) {
        const updated = { ...f, [fieldProp]: value };
        // Auto-detect password field
        if (fieldProp === 'keyName') {
          const lower = value.toLowerCase();
          if (lower.includes('senha') || lower.includes('password') || lower.includes('secret') || lower.includes('key')) {
            updated.isPassword = true;
          }
        }
        return updated;
      }
      return f;
    }));
  };

  const toggleFieldVisibility = (id) => {
    setVisibleFields(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const selectedBank = banks.find(b => b.id === selectedBankId);

  return (
    <div className={classes.root}>
      <Container maxWidth="xl" className={classes.mainContainer}>
        <Typography variant="h5" className={classes.header}>
          <MemoryOutlinedIcon fontSize="large" color="primary" /> Configurações da Inteligência Artificial
        </Typography>

        <Paper className={classes.paper}>
          <Tabs
            value={tab}
            onChange={(e, newVal) => setTab(newVal)}
            indicatorColor="primary"
            textColor="primary"
            className={classes.tabs}
          >
            <Tab label="Bancos" />
            <Tab label="Configurações avançadas" />
            <Tab label="Status banco" disabled />
            <Tab label="Autonomia e Follow-ups" disabled />
          </Tabs>

          {/* TAB 0: Bancos */}
          <TabPanel value={tab} index={0} className={classes.tabPanel}>
            <div className={classes.splitView}>
              <div className={classes.banksList}>
                <Typography variant="subtitle2" gutterBottom color="textSecondary">
                  Use o toggle para ativar/desativar o banco na IA. Arraste para reordenar. O primeiro da lista será o primeiro a ser consultado.
                </Typography>
                
                <Box mb={2} mt={1}>
                  <Button 
                    variant="outlined" 
                    color="primary" 
                    startIcon={<AddIcon />} 
                    fullWidth
                    onClick={() => setAddBankModalOpen(true)}
                  >
                    Adicionar Novo Banco
                  </Button>
                </Box>

                <List style={{ flexGrow: 1, overflowY: "auto" }}>
                  {banks.map((bank, index) => (
                    <ListItem
                      button
                      key={bank.id}
                      onClick={() => handleSelectBank(bank)}
                      className={`${classes.bankItem} ${selectedBankId === bank.id ? classes.bankItemActive : ''}`}
                      draggable
                      onDragStart={(e) => handleDragStart(e, index)}
                      onDragEnter={(e) => handleDragEnter(e, index)}
                      onDragEnd={handleDragEnd}
                      onDragOver={(e) => e.preventDefault()}
                    >
                      <DragIndicatorIcon color="action" style={{ cursor: "grab", marginRight: 8 }} />
                      <div className={classes.orderNumber}>{index + 1}</div>
                      <ListItemText 
                        primary={bank.name} 
                        secondary={bank.enabled ? "• Configurado/Ativo" : "• Inativo"}
                        secondaryTypographyProps={{ 
                          style: { color: bank.enabled ? '#1E9855' : 'inherit' } 
                        }}
                      />
                      <ListItemSecondaryAction style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Switch
                          edge="end"
                          size="small"
                          color="primary"
                          checked={bank.enabled}
                          onChange={(e) => handleBankToggle(bank.id, e.target.checked)}
                        />
                        <Button 
                          size="small" 
                          startIcon={<SettingsIcon />}
                          onClick={() => handleSelectBank(bank)}
                        >
                          Configurar
                        </Button>
                      </ListItemSecondaryAction>
                    </ListItem>
                  ))}
                </List>
              </div>
              
              <div className={classes.bankConfigPanel}>
                {selectedBank ? (
                  <>
                    <Box display="flex" flexDirection="column" mb={3}>
                      <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                        Nome do Banco na Integração:
                      </Typography>
                      <TextField
                        variant="outlined"
                        value={editingBankName}
                        onChange={(e) => setEditingBankName(e.target.value)}
                        fullWidth
                        InputProps={{
                          style: { fontSize: '1.25rem', fontWeight: 500 }
                        }}
                      />
                      <Box mt={1}>
                        <Button variant="text" size="small" startIcon={<HelpOutlineIcon />} color="primary">
                          Como preencher campos dinâmicos?
                        </Button>
                        <Typography variant="body2" color="textSecondary" style={{ marginTop: 8 }}>
                          Adicione os campos exatos que este banco exige (ex: "Usuário", "Senha", "Client ID"). A IA lerá essas chaves automaticamente na hora de integrar!
                        </Typography>
                      </Box>
                    </Box>

                    <Divider style={{ marginBottom: 24 }} />

                    {dynamicFields.map((field) => (
                      <div key={field.id} className={classes.fieldRow}>
                        <TextField
                          label="Nome do Campo"
                          placeholder="Ex: API Key, Senha..."
                          variant="outlined"
                          value={field.keyName}
                          onChange={(e) => handleFieldChange(field.id, 'keyName', e.target.value)}
                          style={{ flex: 1 }}
                        />
                        <TextField
                          label="Valor"
                          placeholder="Insira o dado..."
                          type={field.isPassword && !visibleFields[field.id] ? "password" : "text"}
                          variant="outlined"
                          value={field.value}
                          onChange={(e) => handleFieldChange(field.id, 'value', e.target.value)}
                          style={{ flex: 2 }}
                          InputProps={{
                            endAdornment: field.isPassword && (
                              <InputAdornment position="end">
                                <IconButton onClick={() => toggleFieldVisibility(field.id)} edge="end">
                                  {visibleFields[field.id] ? <Visibility /> : <VisibilityOff />}
                                </IconButton>
                              </InputAdornment>
                            )
                          }}
                        />
                        <IconButton 
                          color="secondary" 
                          onClick={() => handleRemoveField(field.id)}
                          style={{ marginTop: 4 }}
                        >
                          <DeleteOutlineIcon />
                        </IconButton>
                      </div>
                    ))}

                    <Box mt={1}>
                      <Button 
                        variant="outlined" 
                        color="primary" 
                        startIcon={<AddIcon />}
                        onClick={handleAddField}
                      >
                        Adicionar Campo
                      </Button>
                    </Box>

                    <div className={classes.footerConfig}>
                      <Button
                        startIcon={<DeleteOutlineIcon />}
                        style={{ color: '#f44336' }}
                        onClick={handleDeleteBank}
                      >
                        Excluir Banco
                      </Button>
                      <div className={classes.footerButtons}>
                        <Button variant="outlined" onClick={() => setSelectedBankId(null)}>
                          Fechar
                        </Button>
                        <Button variant="contained" color="primary" onClick={handleBankSave}>
                          Salvar Alterações
                        </Button>
                      </div>
                    </div>
                  </>
                ) : (
                  <Typography color="textSecondary" align="center" style={{ marginTop: '20%' }}>
                    Selecione ou crie um banco na lista para configurar.
                  </Typography>
                )}
              </div>
            </div>
          </TabPanel>

          {/* TAB 1: Configurações avançadas (Geral / Antigas) */}
          <TabPanel value={tab} index={1} className={classes.tabPanel}>
            <Box mb={4}>
              <Typography variant="h6" gutterBottom>Modelo da primeira mensagem</Typography>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                Preencha para fixar o texto. Vazio = IA gera automaticamente.
              </Typography>
              <div className={classes.previewContainer}>
                <div className={classes.previewEditor}>
                  <TextField
                    variant="outlined"
                    fullWidth
                    multiline
                    rows={6}
                    value={generalConfig.firstMessageModel || ""}
                    onChange={e => setGeneralConfig({ ...generalConfig, firstMessageModel: e.target.value.substring(0, 800) })}
                    placeholder="Digite aqui sua mensagem inicial"
                  />
                  <div className={classes.characterCount}>
                    <Typography variant="caption" color="textSecondary">
                      {(generalConfig.firstMessageModel || "").length}/800
                    </Typography>
                    <Button variant="contained" color="primary" onClick={handleGeneralSave}>
                      Salvar
                    </Button>
                  </div>
                </div>
                <div className={classes.previewPhone}>
                  <div className={classes.previewHeader}>
                    <ChatBubbleOutlineIcon />
                    <div>
                      <Typography variant="subtitle2" style={{ lineHeight: 1 }}>Preview</Typography>
                      <Typography variant="caption">Primeira mensagem</Typography>
                    </div>
                  </div>
                  <div className={classes.previewBody}>
                    {generalConfig.firstMessageModel ? (
                      <div className={classes.previewMessageBubble}>
                        {generalConfig.firstMessageModel}
                      </div>
                    ) : (
                      <Typography variant="caption" color="textSecondary" align="center" style={{ marginTop: 'auto', marginBottom: 'auto' }}>
                        Preview aparecerá aqui...
                      </Typography>
                    )}
                  </div>
                </div>
              </div>
            </Box>

            <Box mb={4}>
              
              <Box mb={4} p={3} border={1} borderColor="rgba(0, 0, 0, 0.12)" borderRadius={8} bgcolor="rgba(0, 0, 0, 0.02)">
                <Typography variant="subtitle1" style={{ fontWeight: 'bold' }}>Tempo máximo para trocar de banco</Typography>
                <Typography variant="body2" color="textSecondary">
                  Se a simulação demorar mais que isso, pula para o próximo banco.<br/>
                  <span style={{opacity: 0.7}}>* tempo aproximado</span>
                </Typography>
                <Box mt={2} display="flex" alignItems="center" style={{ gap: '10px' }}>
                  <Button variant={generalConfig.maxBankSwitchTime === 10 ? "contained" : "outlined"} color={generalConfig.maxBankSwitchTime === 10 ? "primary" : "default"} onClick={() => setGeneralConfig({ ...generalConfig, maxBankSwitchTime: 10 })}>10 min</Button>
                  <Button variant={generalConfig.maxBankSwitchTime === 30 ? "contained" : "outlined"} color={generalConfig.maxBankSwitchTime === 30 ? "primary" : "default"} onClick={() => setGeneralConfig({ ...generalConfig, maxBankSwitchTime: 30 })}>30 min</Button>
                  <Button variant={generalConfig.maxBankSwitchTime === 60 ? "contained" : "outlined"} color={generalConfig.maxBankSwitchTime === 60 ? "primary" : "default"} onClick={() => setGeneralConfig({ ...generalConfig, maxBankSwitchTime: 60 })}>60 min</Button>
                  <TextField
                    type="number"
                    variant="outlined"
                    size="small"
                    style={{ width: 80 }}
                    value={generalConfig.maxBankSwitchTime || ""}
                    onChange={e => setGeneralConfig({ ...generalConfig, maxBankSwitchTime: parseInt(e.target.value) || 0 })}
                  />
                  <Typography variant="body2" style={{ marginRight: '8px' }}>min</Typography>
                  <Button variant="contained" color="primary" onClick={handleGeneralSave}>
                    Salvar
                  </Button>
                </Box>
              </Box>

              <Box mb={4} p={3} border={1} borderColor="rgba(0, 0, 0, 0.12)" borderRadius={8} bgcolor="rgba(0, 0, 0, 0.02)">
                <Typography variant="subtitle1" style={{ fontWeight: 'bold' }}>Tempo máximo aguardando autorização</Typography>
                <Typography variant="body2" color="textSecondary">
                  Enquanto o cliente não autorizar no banco, o sistema segue verificando em background até esse limite; depois pode seguir para outro banco (cross-sell), se aplicável.<br/>
                  <span style={{opacity: 0.7}}>* tempo aproximado</span>
                </Typography>
                <Box mt={2} display="flex" alignItems="center" style={{ gap: '10px' }}>
                  <Button variant={generalConfig.maxAuthWaitTime === 30 ? "contained" : "outlined"} color={generalConfig.maxAuthWaitTime === 30 ? "primary" : "default"} onClick={() => setGeneralConfig({ ...generalConfig, maxAuthWaitTime: 30 })}>30 min</Button>
                  <Button variant={generalConfig.maxAuthWaitTime === 60 ? "contained" : "outlined"} color={generalConfig.maxAuthWaitTime === 60 ? "primary" : "default"} onClick={() => setGeneralConfig({ ...generalConfig, maxAuthWaitTime: 60 })}>60 min</Button>
                  <Button variant={generalConfig.maxAuthWaitTime === 120 ? "contained" : "outlined"} color={generalConfig.maxAuthWaitTime === 120 ? "primary" : "default"} onClick={() => setGeneralConfig({ ...generalConfig, maxAuthWaitTime: 120 })}>120 min</Button>
                  <TextField
                    type="number"
                    variant="outlined"
                    size="small"
                    style={{ width: 80 }}
                    value={generalConfig.maxAuthWaitTime || ""}
                    onChange={e => setGeneralConfig({ ...generalConfig, maxAuthWaitTime: parseInt(e.target.value) || 0 })}
                  />
                  <Typography variant="body2" style={{ marginRight: '8px' }}>min</Typography>
                  <Button variant="contained" color="primary" onClick={handleGeneralSave}>
                    Salvar
                  </Button>
                </Box>
              </Box>
            </Box>

            <Box mb={4}>
              <Typography variant="h6" gutterBottom>Inteligência Artificial (Geral)</Typography>
              <Divider style={{ marginBottom: 16 }} />
              <FormControlLabel
                control={
                  <Switch
                    checked={generalConfig.enabled}
                    onChange={e => setGeneralConfig({ ...generalConfig, enabled: e.target.checked })}
                    color="primary"
                  />
                }
                label="Habilitar IA Globalmente"
              />
              <TextField
                label="API Key (Anthropic Claude)"
                variant="outlined"
                fullWidth
                margin="normal"
                value={generalConfig.apiKey || ""}
                onChange={e => setGeneralConfig({ ...generalConfig, apiKey: e.target.value })}
