import React, { useState, useEffect, useRef } from "react";
import {
  makeStyles,
  useTheme,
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
  Divider
} from "@material-ui/core";
import Visibility from "@material-ui/icons/Visibility";
import VisibilityOff from "@material-ui/icons/VisibilityOff";
import SettingsIcon from "@material-ui/icons/Settings";
import DragIndicatorIcon from "@material-ui/icons/DragIndicator";
import HelpOutlineIcon from "@material-ui/icons/HelpOutline";
import DeleteOutlineIcon from "@material-ui/icons/DeleteOutline";
import AddIcon from "@material-ui/icons/Add";
import ChatBubbleOutlineIcon from "@material-ui/icons/ChatBubbleOutline";
import ArrowBackIcon from "@material-ui/icons/ArrowBack";
import { toast } from "react-toastify";
import api from "../../../services/api";
import toastError from "../../../errors/toastError";
import BankStatusTab from "./BankStatusTab";
import HandoverRulesTab from "./HandoverRulesTab";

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
    backgroundColor: theme.palette.type === "dark" ? "#111b21" : "#e5ddd5",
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
    backgroundColor: theme.palette.type === "dark" ? "#202c33" : "#fff",
    padding: theme.spacing(1.5),
    borderRadius: "0 8px 8px 8px",
    maxWidth: "90%",
    boxShadow: "0 1px 0.5px rgba(0,0,0,0.13)",
    fontSize: "0.9rem",
    color: theme.palette.type === "dark" ? "#e9edef" : "#303030",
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

const ProductConfig = ({ product, onBack }) => {
  const classes = useStyles();
  const theme = useTheme();
  const [tab, setTab] = useState(0);

  const [productData, setProductData] = useState({
    name: "",
    maxBankSwitchTime: 10,
    maxAuthWaitTime: 30,
    firstMessageModel: ""
  });

  const [banks, setBanks] = useState([]);
  const [selectedBankId, setSelectedBankId] = useState(null);

  const [dynamicFields, setDynamicFields] = useState([]);
  const [editingBankName, setEditingBankName] = useState("");
  const [visibleFields, setVisibleFields] = useState({});

  const [isCreatingBank, setIsCreatingBank] = useState(false);

  const dragItem = useRef();
  const dragOverItem = useRef();

  useEffect(() => {
    if (product) {
      setProductData({
        id: product.id,
        name: product.name,
        maxBankSwitchTime: product.maxBankSwitchTime || 10,
        maxAuthWaitTime: product.maxAuthWaitTime || 30,
        firstMessageModel: product.firstMessageModel || ""
      });
      fetchBanks();
    }
  }, [product]);

  const fetchBanks = async () => {
    try {
      const { data } = await api.get("/ai/products");
      const currentProduct = data.find(p => p.id === product.id);
      if (currentProduct && currentProduct.banks) {
        setBanks(currentProduct.banks);
        if (currentProduct.banks.length > 0 && !selectedBankId) {
          handleSelectBank(currentProduct.banks[0]);
        } else if (selectedBankId) {
          const b = currentProduct.banks.find(x => x.id === selectedBankId);
          if (b) handleSelectBank(b);
        }
      }
    } catch (err) {
      toastError(err);
    }
  };

  const handleSelectBank = (bank) => {
    setIsCreatingBank(false);
    setSelectedBankId(bank.id);
    setEditingBankName(bank.name);
    
    const creds = bank.credentials || {};
    const fields = Object.keys(creds).map((key, index) => ({
      id: Date.now() + index,
      keyName: key,
      value: creds[key],
      isPassword: key.toLowerCase().includes("senha") || key.toLowerCase().includes("password") || key.toLowerCase().includes("secret") || key.toLowerCase().includes("key")
    }));
    
    if (fields.length === 0) {
      fields.push({ id: Date.now(), keyName: "", value: "", isPassword: false });
    }
    
    setDynamicFields(fields);
    setVisibleFields({});
  };

  const startCreatingBank = () => {
    setIsCreatingBank(true);
    setSelectedBankId(null);
    setEditingBankName("");
    setDynamicFields([{ id: Date.now(), keyName: "", value: "", isPassword: false }]);
  };

  const handleSaveBank = async () => {
    if (!editingBankName.trim()) {
      toast.error("Nome do banco é obrigatório");
      return;
    }

    const credentialsJson = {};
    dynamicFields.forEach(field => {
      if (field.keyName.trim() !== "") {
        credentialsJson[field.keyName.trim()] = field.value;
      }
    });

    try {
      if (isCreatingBank) {
        const { data } = await api.post("/ai/banks", {
          name: editingBankName,
          credentials: credentialsJson,
          enabled: true,
          order: banks.length,
          productId: product.id
        });
        toast.success("Banco criado com sucesso!");
        await fetchBanks();
        handleSelectBank(data);
      } else {
        const bank = banks.find(b => b.id === selectedBankId);
        await api.put(`/ai/banks/${selectedBankId}`, {
          name: editingBankName,
          enabled: bank.enabled,
          credentials: credentialsJson
        });
        toast.success("Configurações do banco salvas!");
        fetchBanks();
      }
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

  const handleBankToggle = async (bankId, enabled) => {
    const bank = banks.find(b => b.id === bankId);
    try {
      await api.put(`/ai/banks/${bankId}`, {
        enabled,
        credentials: bank.credentials
      });
      toast.success(`Banco ${enabled ? 'ativado' : 'desativado'}!`);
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
      fetchBanks();
    }
  };

  const handleSaveProductConfig = async () => {
    try {
      await api.put(`/ai/products/${product.id}`, {
        ...productData,
        enabled: product.enabled // Keep current status
      });
      toast.success("Configurações avançadas salvas!");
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
    setVisibleFields(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className={classes.root}>
      <Container maxWidth="xl" className={classes.mainContainer}>
        <div className={classes.header}>
          <IconButton onClick={onBack} color="primary" style={{ marginRight: '16px' }}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h5">
            Configurações {product.name}
          </Typography>
        </div>

        <Paper className={classes.paper}>
          <Tabs
            value={tab}
            onChange={(e, newVal) => setTab(newVal)}
            indicatorColor="primary"
            textColor="primary"
            className={classes.tabs}
          >
            <Tab label="Bancos" />
            <Tab label="Status banco" />
            <Tab label="Configurações avançadas" />
            <Tab label="Autonomia e Follow-ups" />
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
                    onClick={startCreatingBank}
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
                      className={`${classes.bankItem} ${selectedBankId === bank.id && !isCreatingBank ? classes.bankItemActive : ''}`}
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
                {selectedBankId || isCreatingBank ? (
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
                      {!isCreatingBank ? (
                        <Button
                          startIcon={<DeleteOutlineIcon />}
                          style={{ color: '#f44336' }}
                          onClick={handleDeleteBank}
                        >
                          Excluir Banco
                        </Button>
                      ) : <div />}
                      <div className={classes.footerButtons}>
                        <Button variant="outlined" onClick={() => { setIsCreatingBank(false); setSelectedBankId(null); }}>
                          Fechar
                        </Button>
                        <Button variant="contained" color="primary" onClick={handleSaveBank}>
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

          {/* TAB 1: Status banco */}
          <TabPanel value={tab} index={1} className={classes.tabPanel}>
            <BankStatusTab banks={banks} />
          </TabPanel>

          {/* TAB 2: Configurações avançadas */}
          <TabPanel value={tab} index={2} className={classes.tabPanel}>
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
                    value={productData.firstMessageModel || ""}
                    onChange={e => setProductData({ ...productData, firstMessageModel: e.target.value.substring(0, 800) })}
                    placeholder="Digite aqui sua mensagem inicial"
                  />
                  <div className={classes.characterCount}>
                    <Typography variant="caption" color="textSecondary">
                      {(productData.firstMessageModel || "").length}/800
                    </Typography>
                    <Button variant="contained" color="primary" onClick={handleSaveProductConfig}>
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
                    {productData.firstMessageModel ? (
                      <div className={classes.previewMessageBubble}>
                        {productData.firstMessageModel}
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
              <Box mb={4} p={3} border={1} borderColor={theme.palette.divider} borderRadius={8}>
                <Typography variant="subtitle1" style={{ fontWeight: 'bold' }}>Tempo máximo para trocar de banco</Typography>
                <Typography variant="body2" color="textSecondary">
                  Se a simulação demorar mais que isso, pula para o próximo banco.<br/>
                  <span style={{opacity: 0.7}}>* tempo aproximado</span>
                </Typography>
                <Box mt={2} display="flex" alignItems="center" style={{ gap: '10px' }}>
                  <Button variant={productData.maxBankSwitchTime === 10 ? "contained" : "outlined"} color={productData.maxBankSwitchTime === 10 ? "primary" : "default"} onClick={() => setProductData({ ...productData, maxBankSwitchTime: 10 })}>10 min</Button>
                  <Button variant={productData.maxBankSwitchTime === 30 ? "contained" : "outlined"} color={productData.maxBankSwitchTime === 30 ? "primary" : "default"} onClick={() => setProductData({ ...productData, maxBankSwitchTime: 30 })}>30 min</Button>
                  <Button variant={productData.maxBankSwitchTime === 60 ? "contained" : "outlined"} color={productData.maxBankSwitchTime === 60 ? "primary" : "default"} onClick={() => setProductData({ ...productData, maxBankSwitchTime: 60 })}>60 min</Button>
                  <TextField
                    type="number"
                    variant="outlined"
                    size="small"
                    style={{ width: 80 }}
                    value={productData.maxBankSwitchTime}
                    onChange={e => setProductData({ ...productData, maxBankSwitchTime: parseInt(e.target.value) || 0 })}
                  />
                  <Typography variant="body2" style={{ marginRight: '8px' }}>min</Typography>
                  <Button variant="contained" color="primary" onClick={handleSaveProductConfig}>
                    Salvar
                  </Button>
                </Box>
              </Box>

              <Box mb={4} p={3} border={1} borderColor={theme.palette.divider} borderRadius={8}>
                <Typography variant="subtitle1" style={{ fontWeight: 'bold' }}>Tempo máximo aguardando autorização</Typography>
                <Typography variant="body2" color="textSecondary">
                  Enquanto o cliente não autorizar no banco, o sistema segue verificando em background até esse limite; depois pode seguir para outro banco (cross-sell), se aplicável.<br/>
                  <span style={{opacity: 0.7}}>* tempo aproximado</span>
                </Typography>
                <Box mt={2} display="flex" alignItems="center" style={{ gap: '10px' }}>
                  <Button variant={productData.maxAuthWaitTime === 30 ? "contained" : "outlined"} color={productData.maxAuthWaitTime === 30 ? "primary" : "default"} onClick={() => setProductData({ ...productData, maxAuthWaitTime: 30 })}>30 min</Button>
                  <Button variant={productData.maxAuthWaitTime === 60 ? "contained" : "outlined"} color={productData.maxAuthWaitTime === 60 ? "primary" : "default"} onClick={() => setProductData({ ...productData, maxAuthWaitTime: 60 })}>60 min</Button>
                  <Button variant={productData.maxAuthWaitTime === 120 ? "contained" : "outlined"} color={productData.maxAuthWaitTime === 120 ? "primary" : "default"} onClick={() => setProductData({ ...productData, maxAuthWaitTime: 120 })}>120 min</Button>
                  <TextField
                    type="number"
                    variant="outlined"
                    size="small"
                    style={{ width: 80 }}
                    value={productData.maxAuthWaitTime}
                    onChange={e => setProductData({ ...productData, maxAuthWaitTime: parseInt(e.target.value) || 0 })}
                  />
                  <Typography variant="body2" style={{ marginRight: '8px' }}>min</Typography>
                  <Button variant="contained" color="primary" onClick={handleSaveProductConfig}>
                    Salvar
                  </Button>
                </Box>
              </Box>
            </Box>
          </TabPanel>

          {/* TAB 3: Autonomia e Follow-ups */}
          <TabPanel value={tab} index={3} className={classes.tabPanel}>
            <HandoverRulesTab 
              productData={productData} 
              setProductData={setProductData} 
              onSave={handleSaveProductConfig} 
            />
          </TabPanel>
        </Paper>
      </Container>
    </div>
  );
};

export default ProductConfig;
