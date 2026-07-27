import React, { useState, useEffect } from "react";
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
  Grid,
  Card,
  CardContent,
  CardActions,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  InputAdornment,
  Divider
} from "@material-ui/core";
import MemoryOutlinedIcon from "@material-ui/icons/MemoryOutlined";
import DragIndicatorIcon from "@material-ui/icons/DragIndicator";
import TuneIcon from "@material-ui/icons/Tune";
import AddIcon from "@material-ui/icons/Add";
import SettingsIcon from "@material-ui/icons/Settings";
import DeleteOutlineIcon from "@material-ui/icons/DeleteOutline";
import Visibility from "@material-ui/icons/Visibility";
import VisibilityOff from "@material-ui/icons/VisibilityOff";
import { toast } from "react-toastify";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import ProductConfig from "./components/ProductConfig";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";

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
  listCardContainer: {
    backgroundColor: "transparent",
    padding: "0",
  },
  listCard: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    backgroundColor: theme.palette.background.paper,
    border: `1px solid ${theme.palette.divider}`,
    borderRadius: "12px",
    padding: "24px 32px",
    marginBottom: "16px",
    width: "100%",
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.03)",
    transition: "box-shadow 0.2s",
    "&:hover": {
      boxShadow: "0 6px 16px rgba(0, 0, 0, 0.08)",
    }
  },
  listCardLeft: {
    display: "flex",
    alignItems: "flex-start",
    gap: "32px",
  },
  listCardDragHandle: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
    color: theme.palette.text.secondary,
    marginTop: "4px",
    cursor: "grab",
  },
  listCardOrder: {
    color: theme.palette.primary.main,
    fontWeight: "bold",
    fontSize: "14px",
  },
  listCardContent: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  listCardTitle: {
    color: theme.palette.text.primary,
    fontWeight: "bold",
    fontSize: "18px",
    letterSpacing: "0.5px",
  },
  listCardBankList: {
    display: "flex",
    flexDirection: "column",
    border: `1px solid ${theme.palette.divider}`,
    borderRadius: "8px",
    padding: "8px 12px",
    minWidth: "200px",
    backgroundColor: theme.palette.background.default,
  },
  listCardBankItem: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    color: theme.palette.text.secondary,
    fontSize: "13px",
    padding: "6px 0",
    "& span": {
      color: theme.palette.primary.main,
      fontWeight: "bold",
      width: "16px",
    }
  },
  listCardSubtext: {
    color: theme.palette.text.hint || "#999",
    fontSize: "12px",
    marginTop: "4px",
  },
  listCardRight: {
    display: "flex",
    alignItems: "center",
    gap: "24px",
    height: "100%",
    marginTop: "24px", // Align with banks box
  },
  listCardButton: {
    color: theme.palette.text.primary,
    border: `1px solid ${theme.palette.divider}`,
    borderRadius: "8px",
    textTransform: "none",
    padding: "6px 16px",
    "&:hover": {
      backgroundColor: "rgba(0,0,0,0.04)",
      borderColor: theme.palette.text.secondary
    }
  },
  listCardStatus: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    fontSize: "14px",
    fontWeight: 500,
  },
  switchBase: {
    "&$switchChecked": {
      color: "#4caf50",
    },
    "&$switchChecked + $switchTrack": {
      backgroundColor: "#4caf50",
    },
  },
  switchChecked: {},
  switchTrack: {},
  optionBox: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: theme.spacing(2),
    border: `1px solid ${theme.palette.divider}`,
    borderRadius: "8px",
    marginBottom: theme.spacing(2),
  },
  optionBoxDashed: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: theme.spacing(2),
    border: `1px dashed ${theme.palette.divider}`,
    borderRadius: "8px",
    marginTop: theme.spacing(1),
  },
  iaPanel: {
    padding: theme.spacing(4),
    border: `1px solid ${theme.palette.divider}`,
    borderRadius: "12px",
    height: "100%",
    display: "flex",
    flexDirection: "column",
  },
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
  
  const [selectedProduct, setSelectedProduct] = useState(null);

  const [tab, setTab] = useState(0);
  const [products, setProducts] = useState([]);
  
  const [isAddProductModalOpen, setIsAddProductModalOpen] = useState(false);
  const [newProductName, setNewProductName] = useState("");

  const [generalConfig, setGeneralConfig] = useState({
    enabled: false,
    apiKey: "",
    model: "claude-3-5-sonnet-20240620",
    systemPrompt: "",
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

  const [iaConfig, setIaConfig] = useState({
    companyName: "Consig Tech Promotora",
    website: "www.consigtechpromotora.com",
    cnpj: "33559120000182",
    yearsInBusiness: "9",
    state: "SP - São Paulo",
    city: "São Paulo",
    assistantName: "Thainá Lima",
    dailyNotifications: true,
    saleNotifications: true,
    adminNotificationNumber: "",
    overflowNumber: "",
    leadQualificationEnabled: false,
    leadQualificationFollowUp: false,
    leadQualificationMessage: "Olá! Me chamo Catarina Faria, e darei continuidade em seu atendimento 😊\nQual produto deseja fazer sua simulação?",
    paymentSuccessMessage: "*Tudo certo!*\n\nSua transferência já foi realizada e o valor deve estar disponível em sua conta.",
    cardShowCompanyName: true,
    cardCustomLogo: false,
    cardLogoUrl: "",
    cardTitle: "Simulação de sua proposta",
    cardSubtitle: "Condições da proposta",
    cardBadgeLabel: "VALOR SIMULADO",
    cardShowIndicators: true,
    cardIndicator1: "Simulação disponível",
    cardIndicator2: "Carência de 2 meses",
    cardIndicator3: "Valor liberado imediatamente",
    cardCtaTitle: "Condições com transparência",
    cardCtaSubtitle: "Valores da simulação",
    cardCtaTextBelow: "Proposta liberada por tempo limitado.",
    cardFooterText: "Condição personalizada para este atendimento",
    cardShowValidUntil: true,
    cardShowGeneratedAt: true,
    cardValidDays: 1,
  });

  const [showMultiTechPassword, setShowMultiTechPassword] = useState(false);
  const [showLemittiPassword, setShowLemittiPassword] = useState(false);

  useEffect(() => {
    if (!selectedProduct) {
      fetchProducts();
      fetchConfigs();
    }
  }, [selectedProduct]);

  const fetchProducts = async () => {
    try {
      const { data } = await api.get("/ai/products");
      setProducts(data);
    } catch (err) {
      toastError(err);
    }
  };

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
        setIaConfig({
          companyName: generalData.companyName || "Consig Tech Promotora",
          website: generalData.website || "www.consigtechpromotora.com",
          cnpj: generalData.cnpj || "33559120000182",
          yearsInBusiness: generalData.yearsInBusiness || "9",
          state: generalData.state || "SP - São Paulo",
          city: generalData.city || "São Paulo",
          assistantName: generalData.assistantName || "Thainá Lima",
          dailyNotifications: generalData.dailyNotifications !== false,
          saleNotifications: generalData.saleNotifications !== false,
          adminNotificationNumber: generalData.adminNotificationNumber || "",
          overflowNumber: generalData.overflowNumber || "",
          leadQualificationEnabled: generalData.leadQualificationEnabled ?? false,
          leadQualificationFollowUp: generalData.leadQualificationFollowUp ?? false,
          leadQualificationMessage: generalData.leadQualificationMessage || "Olá! Me chamo Catarina Faria, e darei continuidade em seu atendimento 😊\nQual produto deseja fazer sua simulação?",
          paymentSuccessMessage: generalData.paymentSuccessMessage || "*Tudo certo!*\n\nSua transferência já foi realizada e o valor deve estar disponível em sua conta.",
          cardShowCompanyName: generalData.cardShowCompanyName ?? true,
          cardCustomLogo: generalData.cardCustomLogo ?? false,
          cardLogoUrl: generalData.cardLogoUrl || "",
          cardTitle: generalData.cardTitle || "Simulação de sua proposta",
          cardSubtitle: generalData.cardSubtitle || "Condições da proposta",
          cardBadgeLabel: generalData.cardBadgeLabel || "VALOR SIMULADO",
          cardShowIndicators: generalData.cardShowIndicators ?? true,
          cardIndicator1: generalData.cardIndicator1 || "Simulação disponível",
          cardIndicator2: generalData.cardIndicator2 || "Carência de 2 meses",
          cardIndicator3: generalData.cardIndicator3 || "Valor liberado imediatamente",
          cardCtaTitle: generalData.cardCtaTitle || "Condições com transparência",
          cardCtaSubtitle: generalData.cardCtaSubtitle || "Valores da simulação",
          cardCtaTextBelow: generalData.cardCtaTextBelow || "Proposta liberada por tempo limitado.",
          cardFooterText: generalData.cardFooterText || "Condição personalizada para este atendimento",
          cardShowValidUntil: generalData.cardShowValidUntil ?? true,
          cardShowGeneratedAt: generalData.cardShowGeneratedAt ?? true,
          cardValidDays: generalData.cardValidDays ?? 1,
        });
      }

      const { data: scraperData } = await api.get("/ai/scraper-config");
      if (scraperData) setScraperConfig(scraperData);
    } catch (err) {
      toastError(err);
    }
  };

  const handleCreateProduct = async () => {
    if (!newProductName.trim()) return;
    try {
      await api.post("/ai/products", {
        name: newProductName,
        maxBankSwitchTime: 10,
        maxAuthWaitTime: 30,
        firstMessageModel: "",
        enabled: true,
        order: products.length
      });
      toast.success("Produto criado com sucesso!");
      setIsAddProductModalOpen(false);
      setNewProductName("");
      fetchProducts();
    } catch (err) {
      toastError(err);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm("Atenção! Ao excluir o produto, todos os bancos associados também serão apagados. Deseja continuar?")) return;
    try {
      await api.delete(`/ai/products/${id}`);
      toast.success("Produto excluído com sucesso!");
      fetchProducts();
    } catch (err) {
      toastError(err);
    }
  };

  const handleProductToggle = async (product, enabled) => {
    try {
      await api.put(`/ai/products/${product.id}`, {
        ...product,
        enabled
      });
      toast.success(`Produto ${enabled ? 'ativado' : 'desativado'} com sucesso!`);
      fetchProducts();
    } catch (err) {
      toastError(err);
    }
  };

  const handleDragEnd = async (result) => {
    if (!result.destination) return;
    
    const items = Array.from(products);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);
    
    const updatedProducts = items.map((p, idx) => ({ ...p, order: idx }));
    setProducts(updatedProducts); // optimistic UI update

    try {
      await api.post("/ai/products/reorder", { 
        products: updatedProducts.map(p => ({ id: p.id, order: p.order })) 
      });
    } catch (err) {
      toastError(err);
      fetchProducts(); // revert on failure
    }
  };

  const handleGeneralSave = async () => {
    try {
      await api.put("/ai/config", { ...generalConfig, ...lemittiConfig });
      toast.success("Configurações gerais salvas com sucesso!");
    } catch (err) {
      toastError(err);
    }
  };

  const handleIaSave = async () => {
    try {
      await api.put("/ai/config", iaConfig);
      toast.success("Configurações da IA salvas com sucesso!");
    } catch (err) {
      toastError(err);
    }
  };

  const handleAdminNumberChange = (e) => {
    let value = e.target.value.replace(/\D/g, "");
    if (value.length > 13) value = value.slice(0, 13);
    setIaConfig({ ...iaConfig, adminNotificationNumber: value });
  };

  const handleOverflowNumberChange = (e) => {
    let value = e.target.value.replace(/\D/g, "");
    if (value.length > 13) value = value.slice(0, 13);
    setIaConfig({ ...iaConfig, overflowNumber: value });
  };

  const getMaskedAdminNumber = (value) => {
    if (!value) return "";
    let v = value.replace(/\D/g, "");
    if (v.length <= 2) return `+${v}`;
    if (v.length <= 4) return `+${v.slice(0,2)} (${v.slice(2)}`;
    if (v.length <= 8) return `+${v.slice(0,2)} (${v.slice(2,4)}) ${v.slice(4)}`;
    if (v.length <= 12) return `+${v.slice(0,2)} (${v.slice(2,4)}) ${v.slice(4,8)}-${v.slice(8)}`;
    return `+${v.slice(0,2)} (${v.slice(2,4)}) ${v.slice(4,9)}-${v.slice(9,13)}`;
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

  // Se um produto foi selecionado, renderiza o componente filho em tela cheia
  if (selectedProduct) {
    return <ProductConfig product={selectedProduct} onBack={() => setSelectedProduct(null)} />;
  }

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
            <Tab label="Produtos" />
            <Tab label="Configurações Globais" />
            <Tab label="IA" />
            <Tab label="Card de Simulação" />
          </Tabs>

          {/* TAB 0: Produtos */}
          <TabPanel value={tab} index={0} className={classes.tabPanel}>
            <Box mb={4} display="flex" justifyContent="space-between" alignItems="center">
              <div>
                <Typography variant="h6">Gerenciamento de Produtos</Typography>
                <Typography variant="body2" color="textSecondary">
                  Crie produtos (ex: CLT, FGTS) e configure bancos, regras e tempos específicos para cada um.
                </Typography>
              </div>
              <Button 
                variant="contained" 
                color="primary" 
                startIcon={<AddIcon />}
                onClick={() => setIsAddProductModalOpen(true)}
              >
                Novo Produto
              </Button>
            </Box>

            <DragDropContext onDragEnd={handleDragEnd}>
              <Droppable droppableId="products-list">
                {(provided) => (
                  <div
                    className={classes.listCardContainer}
                    {...provided.droppableProps}
                    ref={provided.innerRef}
                  >
                    {products.map((product, index) => (
                      <Draggable key={product.id.toString()} draggableId={product.id.toString()} index={index}>
                        {(provided) => (
                          <div
                            className={classes.listCard}
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                          >
                            {/* Left Side */}
                            <div className={classes.listCardLeft}>
                              <div
                                className={classes.listCardDragHandle}
                                {...provided.dragHandleProps}
                              >
                                <DragIndicatorIcon fontSize="small" />
                                <span className={classes.listCardOrder}>{index + 1}º</span>
                              </div>
                              
                              <div className={classes.listCardContent}>
                                <Typography className={classes.listCardTitle}>
                                  {product.name}
                                </Typography>
                                
                                <div className={classes.listCardBankList}>
                                  {product.banks && product.banks.length > 0 ? (
                                    <>
                                      {product.banks.slice(0, 3).map((bank, bIndex) => (
                                        <div key={bank.id} className={classes.listCardBankItem}>
                                          <span>{bIndex + 1}</span> {bank.name}
                                        </div>
                                      ))}
                                      {product.banks.length > 3 && (
                                        <div className={classes.listCardBankItem} style={{ color: "#888", fontStyle: "italic" }}>
                                          + {product.banks.length - 3} outros...
                                        </div>
                                      )}
                                    </>
                                  ) : (
                                    <div className={classes.listCardBankItem}>Nenhum banco</div>
                                  )}
                                </div>
                                <Typography className={classes.listCardSubtext}>
                                  Arraste para reordenar
                                </Typography>
                              </div>
                            </div>

                            {/* Right Side */}
                            <div className={classes.listCardRight}>
                              <Button
                                className={classes.listCardButton}
                                startIcon={<TuneIcon />}
                                onClick={() => setSelectedProduct(product)}
                              >
                                Configurar
                              </Button>

                              <Button
                                className={classes.listCardButton}
                                style={{ minWidth: 40, padding: "6px 8px", borderColor: "transparent" }}
                                onClick={() => handleDeleteProduct(product.id)}
                              >
                                <DeleteOutlineIcon style={{ color: "#f44336" }} />
                              </Button>

                              <div className={classes.listCardStatus}>
                                <span style={{ color: product.enabled ? "#4caf50" : "#f44336" }}>
                                  {product.enabled ? "Ativo" : "Inativo"}
                                </span>
                                <Switch
                                  size="small"
                                  classes={{
                                    switchBase: classes.switchBase,
                                    checked: classes.switchChecked,
                                    track: classes.switchTrack,
                                  }}
                                  checked={product.enabled}
                                  onChange={(e) => handleProductToggle(product, e.target.checked)}
                                />
                              </div>
                            </div>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </DragDropContext>

            {products.length === 0 && (
              <Box mt={4} textAlign="center">
                <Typography color="textSecondary">Nenhum produto cadastrado.</Typography>
              </Box>
            )}
          </TabPanel>

          {/* TAB 1: Configurações Globais */}
          <TabPanel value={tab} index={1} className={classes.tabPanel}>
            <Box mb={4}>
              <Typography variant="h6" gutterBottom>Inteligência Artificial (Geral)</Typography>
              <Divider style={{ marginBottom: 16 }} />

              <Paper variant="outlined" style={{ marginBottom: 32, padding: 24, borderRadius: 8, display: 'flex', gap: 24 }}>
                <Box>
                  <Typography variant="subtitle2" color="textSecondary">Total de Input Tokens (Gastos)</Typography>
                  <Typography variant="h5" style={{ fontWeight: 'bold', color: '#1976d2' }}>
                    {generalConfig.totalInputTokens?.toLocaleString() || 0}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="subtitle2" color="textSecondary">Total de Output Tokens (Gerados)</Typography>
                  <Typography variant="h5" style={{ fontWeight: 'bold', color: '#388e3c' }}>
                    {generalConfig.totalOutputTokens?.toLocaleString() || 0}
                  </Typography>
                </Box>
              </Paper>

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
              />
              <TextField
                label="API Key (OpenAI Whisper - Áudios)"
                variant="outlined"
                fullWidth
                margin="normal"
                value={generalConfig.openaiApiKey || ""}
                onChange={e => setGeneralConfig({ ...generalConfig, openaiApiKey: e.target.value })}
                helperText="Chave opcional para transcrever áudios. Deixe em branco se não quiser transcrever voz."
              />
              <TextField
                label="System Prompt"
                variant="outlined"
                fullWidth
                multiline
                rows={4}
                margin="normal"
                value={generalConfig.systemPrompt || ""}
                onChange={e => setGeneralConfig({ ...generalConfig, systemPrompt: e.target.value })}
                helperText="Instruções fundamentais de como a IA deve se portar, tratar objeções etc."
              />
              <Box mt={2}>
                <Button variant="contained" color="primary" onClick={handleGeneralSave}>
                  Salvar IA
                </Button>
              </Box>
            </Box>

            <Box mb={4}>
              <Typography variant="h6" gutterBottom>Credenciais do Sistema Multi Tech</Typography>
              <Divider style={{ marginBottom: 16 }} />
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    label="URL de Login"
                    variant="outlined"
                    fullWidth
                    value={scraperConfig.loginUrl || ""}
                    onChange={e => setScraperConfig({ ...scraperConfig, loginUrl: e.target.value })}
                    placeholder="https://multitech..."
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Usuário (CPF/Login)"
                    variant="outlined"
                    fullWidth
                    value={scraperConfig.username || ""}
                    onChange={e => setScraperConfig({ ...scraperConfig, username: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Senha"
                    variant="outlined"
                    type={showMultiTechPassword ? "text" : "password"}
                    fullWidth
                    value={scraperConfig.password || ""}
                    onChange={e => setScraperConfig({ ...scraperConfig, password: e.target.value })}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton onClick={() => setShowMultiTechPassword(!showMultiTechPassword)} edge="end">
                            {showMultiTechPassword ? <Visibility /> : <VisibilityOff />}
                          </IconButton>
                        </InputAdornment>
                      )
                    }}
                  />
                </Grid>
              </Grid>
              <Box mt={2} display="flex" gap={2}>
                <Button variant="contained" color="primary" onClick={handleScraperSave}>
                  Salvar Multi Tech
                </Button>
              </Box>
            </Box>

            <Box mb={4}>
              <Typography variant="h6" gutterBottom>Credenciais do Sistema Lemitti (Consulta de CPF)</Typography>
              <Divider style={{ marginBottom: 16 }} />
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    label="URL da Lemitti"
                    variant="outlined"
                    fullWidth
                    value={lemittiConfig.lemittiUrl || ""}
                    onChange={e => setLemittiConfig({ ...lemittiConfig, lemittiUrl: e.target.value })}
                    placeholder="https://lemitti.com/..."
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Usuário (Email)"
                    variant="outlined"
                    fullWidth
                    value={lemittiConfig.lemittiEmail || ""}
                    onChange={e => setLemittiConfig({ ...lemittiConfig, lemittiEmail: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Senha"
                    variant="outlined"
                    type={showLemittiPassword ? "text" : "password"}
                    fullWidth
                    value={lemittiConfig.lemittiPassword || ""}
                    onChange={e => setLemittiConfig({ ...lemittiConfig, lemittiPassword: e.target.value })}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton onClick={() => setShowLemittiPassword(!showLemittiPassword)} edge="end">
                            {showLemittiPassword ? <Visibility /> : <VisibilityOff />}
                          </IconButton>
                        </InputAdornment>
                      )
                    }}
                  />
                </Grid>
              </Grid>
              <Box mt={2}>
                <Button variant="contained" color="primary" onClick={handleGeneralSave}>
                  Salvar Lemitti
                </Button>
              </Box>
            </Box>
          </TabPanel>

          {/* TAB 2: IA */}
          <TabPanel value={tab} index={2} className={classes.tabPanel}>
            <Grid container spacing={4}>
              {/* Left Column */}
              <Grid item xs={12} md={6}>
                <div className={classes.iaPanel}>
                  <Typography variant="h6" style={{ fontWeight: "bold", marginBottom: 4 }}>Dados da Empresa</Typography>
                  <Typography variant="body2" color="textSecondary" style={{ marginBottom: 32 }}>
                    Usados pela IA para se apresentar aos clientes
                  </Typography>

                  <TextField
                    label="Nome da Empresa"
                    variant="outlined"
                    fullWidth
                    margin="normal"
                    value={iaConfig.companyName}
                    onChange={e => setIaConfig({ ...iaConfig, companyName: e.target.value })}
                  />
                  
                  <TextField
                    label="Website"
                    variant="outlined"
                    fullWidth
                    margin="normal"
                    value={iaConfig.website}
                    onChange={e => setIaConfig({ ...iaConfig, website: e.target.value })}
                  />

                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        label="CNPJ"
                        variant="outlined"
                        fullWidth
                        margin="normal"
                        value={iaConfig.cnpj}
                        onChange={e => setIaConfig({ ...iaConfig, cnpj: e.target.value })}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        label="Anos de Atuação"
                        variant="outlined"
                        fullWidth
                        margin="normal"
                        value={iaConfig.yearsInBusiness}
                        onChange={e => setIaConfig({ ...iaConfig, yearsInBusiness: e.target.value })}
                      />
                    </Grid>
                  </Grid>

                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        label="Estado"
                        variant="outlined"
                        fullWidth
                        margin="normal"
                        value={iaConfig.state}
                        onChange={e => setIaConfig({ ...iaConfig, state: e.target.value })}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        label="Cidade"
                        variant="outlined"
                        fullWidth
                        margin="normal"
                        value={iaConfig.city}
                        onChange={e => setIaConfig({ ...iaConfig, city: e.target.value })}
                      />
                    </Grid>
                  </Grid>
                </div>
              </Grid>

              {/* Right Column */}
              <Grid item xs={12} md={6}>
                <div className={classes.iaPanel}>
                  <Box display="flex" alignItems="center" style={{ marginBottom: 4 }}>
                    <Typography variant="h6" style={{ fontWeight: "bold" }}>Identidade da Assistente</Typography>
                  </Box>
                  <Typography variant="body2" color="textSecondary" style={{ marginBottom: 32 }}>
                    Como sua IA se apresenta para os clientes
                  </Typography>

                  <TextField
                    label="Nome da Assistente"
                    variant="outlined"
                    fullWidth
                    margin="normal"
                    value={iaConfig.assistantName}
                    onChange={e => setIaConfig({ ...iaConfig, assistantName: e.target.value })}
                    helperText="Este é o nome que aparecerá nas mensagens do WhatsApp."
                    style={{ marginBottom: 24 }}
                  />

                  <Box display="flex" flexDirection="column" gap={2}>
                    <TextField
                      label="Número do Admin (WhatsApp)"
                      variant="outlined"
                      fullWidth
                      margin="normal"
                      value={getMaskedAdminNumber(iaConfig.adminNotificationNumber)}
                      onChange={handleAdminNumberChange}
                      helperText="O número que receberá o alerta de vendas e resumo diário."
                    />

                    <Box className={classes.optionBox}>
                      <Box>
                        <Typography variant="subtitle2" style={{ fontWeight: "bold" }}>Notificações diárias</Typography>
                        <Typography variant="caption" color="textSecondary">Alertas enviados ao seu WhatsApp todos os dias às 18h</Typography>
                      </Box>
                      <Switch
                        color="primary"
                        checked={iaConfig.dailyNotifications}
                        onChange={e => setIaConfig({ ...iaConfig, dailyNotifications: e.target.checked })}
                      />
                    </Box>

                    <Box className={classes.optionBox}>
                      <Box>
                        <Typography variant="subtitle2" style={{ fontWeight: "bold" }}>Notificações de venda</Typography>
                        <Typography variant="caption" color="textSecondary">Receba um alerta no navegador ou celular sempre que uma proposta for paga</Typography>
                      </Box>
                      <Switch
                        color="primary"
                        checked={iaConfig.saleNotifications}
                        onChange={e => setIaConfig({ ...iaConfig, saleNotifications: e.target.checked })}
                      />
                    </Box>

                    <Box className={classes.optionBoxDashed}>
                      <Box>
                        <Typography variant="subtitle2" style={{ fontWeight: "bold" }}>Notificações neste dispositivo</Typography>
                        <Typography variant="caption" color="textSecondary">Ative para receber alertas de venda neste navegador.</Typography>
                      </Box>
                      <Button variant="contained" color="primary" size="small" style={{ textTransform: "none", borderRadius: 8 }}>
                        Ativar
                      </Button>
                    </Box>
                  </Box>
                </div>
              </Grid>
            </Grid>

            <Box mt={4}>
              <div className={classes.iaPanel}>
                <Typography variant="h6" style={{ fontWeight: "bold", marginBottom: 4 }}>Telefone de Transbordo</Typography>
                <Typography variant="body2" color="textSecondary" style={{ marginBottom: 24 }}>
                  Número de emergência para quando a IA precisar transferir o atendimento a um humano
                </Typography>
                
                <Box maxWidth={400}>
                  <TextField
                    label="Número"
                    variant="outlined"
                    fullWidth
                    margin="normal"
                    value={getMaskedAdminNumber(iaConfig.overflowNumber)}
                    onChange={handleOverflowNumberChange}
                  />
                </Box>
              </div>
            </Box>
            
            <Box mt={4}>
              <div className={classes.iaPanel}>
                <Typography variant="h6" style={{ fontWeight: "bold", marginBottom: 4 }}>Qualificação de Lead</Typography>
                <Typography variant="body2" color="textSecondary" style={{ marginBottom: 24 }}>
                  Pergunte o produto de interesse antes de iniciar o atendimento
                </Typography>

                <Box className={classes.optionBox}>
                  <Box>
                    <Typography variant="subtitle2" style={{ fontWeight: "bold" }}>Habilitar qualificação</Typography>
                    <Typography variant="caption" color="textSecondary">Ativa o filtro de produto antes do atendimento</Typography>
                  </Box>
                  <Switch
                    color="primary"
                    checked={iaConfig.leadQualificationEnabled}
                    onChange={e => setIaConfig({ ...iaConfig, leadQualificationEnabled: e.target.checked })}
                  />
                </Box>

                <Box className={classes.optionBox} style={{ marginBottom: 32 }}>
                  <Box>
                    <Typography variant="subtitle2" style={{ fontWeight: "bold" }}>Habilitar follow-up na qualificação</Typography>
                    <Typography variant="caption" color="textSecondary">Permite que a IA envie uma mensagem de lembrete se o lead não responder</Typography>
                  </Box>
                  <Switch
                    color="primary"
                    checked={iaConfig.leadQualificationFollowUp}
                    onChange={e => setIaConfig({ ...iaConfig, leadQualificationFollowUp: e.target.checked })}
                  />
                </Box>

                <Grid container spacing={4}>
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle2" style={{ fontWeight: "bold", marginBottom: 8 }}>Mensagem de Qualificação</Typography>
                    <TextField
                      variant="outlined"
                      fullWidth
                      multiline
                      minRows={3}
                      value={iaConfig.leadQualificationMessage}
                      onChange={e => setIaConfig({ ...iaConfig, leadQualificationMessage: e.target.value })}
                      style={{ marginBottom: 24 }}
                    />

                    <Typography variant="subtitle2" style={{ fontWeight: "bold", marginBottom: 8 }}>Produtos a oferecer</Typography>
                    <Grid container spacing={1} style={{ marginBottom: 16 }}>
                      {products.map(product => (
                        <Grid item key={product.id}>
                          <FormControlLabel
                            control={
                              <Switch
                                size="small"
                                checked={product.enabled}
                                onChange={(e) => handleProductToggle(product, e.target.checked)}
                                color="primary"
                              />
                            }
                            label={<span style={{ fontSize: "0.85rem" }}>{product.name}</span>}
                          />
                        </Grid>
                      ))}
                    </Grid>
                    
                    <Typography variant="caption" color="textSecondary" style={{ display: "block", marginBottom: 8 }}>Outros produtos</Typography>
                    <Button 
                      variant="outlined" 
                      color="primary"
                      style={{ textTransform: "none" }}
                      onClick={() => setIsAddProductModalOpen(true)}
                    >
                      + Adicionar outro
                    </Button>
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <Box style={{ border: "1px solid #1a5e4d", borderRadius: 8, overflow: "hidden", backgroundColor: "#efeae2" }}>
                      <Box style={{ backgroundColor: "#128c7e", padding: "12px 16px", display: "flex", alignItems: "center" }}>
                        <Box style={{ width: 32, height: 32, borderRadius: "50%", backgroundColor: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", marginRight: 12 }}>
                          <span style={{ color: "#fff", fontSize: 18 }}>💬</span>
                        </Box>
                        <Box>
                          <Typography style={{ color: "#fff", fontWeight: "bold", fontSize: "0.9rem", lineHeight: 1 }}>Preview</Typography>
                          <Typography style={{ color: "rgba(255,255,255,0.8)", fontSize: "0.75rem" }}>Qualificação de lead</Typography>
                        </Box>
                      </Box>
                      <Box style={{ padding: 16 }}>
                        <Box style={{ backgroundColor: "#fff", borderRadius: "0 8px 8px 8px", padding: 12, display: "inline-block", maxWidth: "90%", color: "#000", fontSize: "0.9rem", boxShadow: "0 1px 2px rgba(0,0,0,0.1)" }}>
                          <span style={{ whiteSpace: "pre-wrap" }}>{iaConfig.leadQualificationMessage}</span>
                          <Box mt={1}>
                            {products.filter(p => p.enabled).map((p, idx) => (
                              <div key={p.id}>{idx + 1}. {p.name}</div>
                            ))}
                          </Box>
                        </Box>
                      </Box>
                    </Box>
                  </Grid>
                </Grid>
              </div>
            </Box>

            <Box mt={4}>
              <div className={classes.iaPanel}>
                <Box display="flex" alignItems="center" style={{ marginBottom: 4 }}>
                  <Typography variant="h6" style={{ fontWeight: "bold" }}>Mensagem após pagamento confirmado</Typography>
                </Box>
                <Typography variant="body2" color="textSecondary" style={{ marginBottom: 24 }}>
                  Enviada ao cliente quando o banco confirmar o pagamento (FGTS e CLT). Ideal para link do Google, agradecimentos ou indicações. Deixe vazio para enviar apenas a mensagem padrão.
                </Typography>

                <Grid container spacing={4}>
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle2" style={{ fontWeight: "bold", marginBottom: 8 }}>Mensagem extra</Typography>
                    <TextField
                      variant="outlined"
                      fullWidth
                      multiline
                      minRows={4}
                      value={iaConfig.paymentSuccessMessage}
                      onChange={e => setIaConfig({ ...iaConfig, paymentSuccessMessage: e.target.value })}
                      style={{ marginBottom: 8 }}
                    />
                    <Typography variant="caption" color="textSecondary">
                      {iaConfig.paymentSuccessMessage.length}/4000 caracteres
                    </Typography>
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <Box style={{ border: "1px solid #1a5e4d", borderRadius: 8, overflow: "hidden", backgroundColor: "#efeae2" }}>
                      <Box style={{ backgroundColor: "#128c7e", padding: "12px 16px", display: "flex", alignItems: "center" }}>
                        <Box style={{ width: 32, height: 32, borderRadius: "50%", backgroundColor: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", marginRight: 12 }}>
                          <span style={{ color: "#fff", fontSize: 18 }}>💬</span>
                        </Box>
                        <Box>
                          <Typography style={{ color: "#fff", fontWeight: "bold", fontSize: "0.9rem", lineHeight: 1 }}>
                            {iaConfig.assistantName}
                          </Typography>
                          <Typography style={{ color: "rgba(255,255,255,0.8)", fontSize: "0.75rem" }}>
                            Preview — confirmação de pagamento
                          </Typography>
                        </Box>
                      </Box>
                      <Box style={{ padding: 16 }}>
                        <Box style={{ backgroundColor: "#fff", borderRadius: "0 8px 8px 8px", padding: 12, display: "block", maxWidth: "90%", color: "#000", fontSize: "0.9rem", boxShadow: "0 1px 2px rgba(0,0,0,0.1)", marginBottom: 12 }}>
                          <span style={{ whiteSpace: "pre-wrap" }}>{`*Tudo certo!*\n\nSua transferência já foi realizada e o valor deve estar disponível em sua conta.`}</span>
                          <Typography variant="caption" style={{ display: "block", textAlign: "right", color: "#aaa", marginTop: 4, fontSize: "0.6rem" }}>Padrão</Typography>
                        </Box>

                        {iaConfig.paymentSuccessMessage && (
                          <Box style={{ backgroundColor: "#fff", borderRadius: "0 8px 8px 8px", padding: 12, display: "block", maxWidth: "90%", color: "#000", fontSize: "0.9rem", boxShadow: "0 1px 2px rgba(0,0,0,0.1)" }}>
                            <span style={{ whiteSpace: "pre-wrap" }}>{iaConfig.paymentSuccessMessage}</span>
                            <Typography variant="caption" style={{ display: "block", textAlign: "right", color: "#aaa", marginTop: 4, fontSize: "0.6rem" }}>Sua mensagem extra</Typography>
                          </Box>
                        )}
                      </Box>
                    </Box>
                  </Grid>
                </Grid>
              </div>
            </Box>
            
            <Box mt={4} display="flex" justifyContent="flex-start">
              <Button variant="contained" color="primary" onClick={handleIaSave} style={{ padding: "10px 24px" }}>
                Salvar Configurações da IA
              </Button>
            </Box>
          </TabPanel>

          {/* TAB 3: Card de Simulação */}
          <TabPanel value={tab} index={3} className={classes.tabPanel}>
            <Box style={{ padding: "0 16px" }}>
              <Box mb={4}>
                <Typography variant="h5" style={{ fontWeight: "bold", display: "flex", alignItems: "center", gap: 8 }}>
                  Card de Simulação
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Personalize a identidade visual do card enviado aos clientes
                </Typography>
              </Box>

              <Grid container spacing={4}>
                {/* Editor Column */}
                <Grid item xs={12} md={6}>
                  <Box style={{ border: "1px solid #e0e0e0", borderRadius: 12, padding: 24 }}>
                    <Box display="flex" alignItems="center" mb={3} gap={1}>
                      <Typography variant="subtitle1" style={{ fontWeight: "bold" }}>Identidade visual — card de simulação</Typography>
                    </Box>

                    {/* MARCA */}
                  <Typography variant="overline" color="textSecondary" style={{ letterSpacing: 1 }}>MARCA</Typography>
                  <Box mb={4}>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                      <Box>
                        <Typography variant="subtitle2" style={{ fontWeight: "bold" }}>Mostrar nome da empresa</Typography>
                        <Typography variant="caption" color="textSecondary">Exibe abaixo do subtítulo (campo Nome da Empresa desta página)</Typography>
                      </Box>
                      <Switch color="primary" checked={iaConfig.cardShowCompanyName} onChange={e => setIaConfig({...iaConfig, cardShowCompanyName: e.target.checked})} />
                    </Box>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                      <Box>
                        <Typography variant="subtitle2" style={{ fontWeight: "bold" }}>Logo personalizada</Typography>
                        <Typography variant="caption" color="textSecondary">Desligado: usa a logo VendeAI. Ligado: informe URL HTTPS da sua marca.</Typography>
                      </Box>
                      <Switch color="primary" checked={iaConfig.cardCustomLogo} onChange={e => setIaConfig({...iaConfig, cardCustomLogo: e.target.checked})} />
                    </Box>
                    {iaConfig.cardCustomLogo && (
                      <>
                        <Typography variant="subtitle2" style={{ fontWeight: "bold", marginBottom: 8 }}>URL da logo (HTTPS)</Typography>
                        <TextField 
                          fullWidth 
                          variant="outlined" 
                          value={iaConfig.cardLogoUrl} 
                          onChange={e => setIaConfig({...iaConfig, cardLogoUrl: e.target.value})}
                          InputProps={{ style: { fontSize: '0.8rem' } }}
                        />
                      </>
                    )}
                  </Box>

                  {/* TEXTOS */}
                  <Typography variant="overline" color="textSecondary" style={{ letterSpacing: 1 }}>TEXTOS</Typography>
                  <Typography variant="caption" color="textSecondary" style={{ display: "block", marginBottom: 16 }}>Linha no topo do card: ✨ TÍTULO • CLT ou FGTS (só o título é editável abaixo).</Typography>
                  
                  <Box mb={4}>
                    <Typography variant="subtitle2" style={{ fontWeight: "bold", marginBottom: 8 }}>Título</Typography>
                    <TextField 
                      fullWidth 
                      variant="outlined" 
                      value={iaConfig.cardTitle} 
                      onChange={e => setIaConfig({...iaConfig, cardTitle: e.target.value})}
                      style={{ marginBottom: 16 }}
                      InputProps={{ style: { fontSize: '0.8rem' } }}
                    />
                    <Typography variant="subtitle2" style={{ fontWeight: "bold", marginBottom: 8 }}>Subtítulo (abaixo do nome do cliente)</Typography>
                    <TextField 
                      fullWidth 
                      variant="outlined" 
                      value={iaConfig.cardSubtitle} 
                      onChange={e => setIaConfig({...iaConfig, cardSubtitle: e.target.value})}
                      style={{ marginBottom: 16 }}
                      InputProps={{ style: { fontSize: '0.8rem' } }}
                    />
                    <Typography variant="subtitle2" style={{ fontWeight: "bold", marginBottom: 8 }}>Selo acima do valor principal</Typography>
                    <TextField 
                      fullWidth 
                      variant="outlined" 
                      value={iaConfig.cardBadgeLabel} 
                      onChange={e => setIaConfig({...iaConfig, cardBadgeLabel: e.target.value})}
                      InputProps={{ style: { fontSize: '0.8rem' } }}
                    />
                  </Box>

                  {/* INDICADORES NO CABEÇALHO */}
                  <Typography variant="overline" color="textSecondary" style={{ letterSpacing: 1 }}>INDICADORES NO CABEÇALHO</Typography>
                  <Typography variant="caption" color="textSecondary" style={{ display: "block", marginBottom: 16 }}>Três frases ao lado dos pontos coloridos (editáveis).</Typography>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <Typography variant="subtitle2" style={{ fontWeight: "bold" }}>Mostrar indicadores</Typography>
                    <Switch color="primary" checked={iaConfig.cardShowIndicators} onChange={e => setIaConfig({...iaConfig, cardShowIndicators: e.target.checked})} />
                  </Box>
                  {iaConfig.cardShowIndicators && (
                    <Grid container spacing={2}>
                      <Grid item xs={12} md={4}>
                        <Typography variant="caption" style={{ fontWeight: "bold", display: "block", marginBottom: 4 }}>Indicador 1</Typography>
                        <TextField size="small" fullWidth variant="outlined" value={iaConfig.cardIndicator1} onChange={e => setIaConfig({...iaConfig, cardIndicator1: e.target.value})} InputProps={{ style: { fontSize: '0.8rem' } }} />
                      </Grid>
                      <Grid item xs={12} md={4}>
                        <Typography variant="caption" style={{ fontWeight: "bold", display: "block", marginBottom: 4 }}>Indicador 2</Typography>
                        <TextField size="small" fullWidth variant="outlined" value={iaConfig.cardIndicator2} onChange={e => setIaConfig({...iaConfig, cardIndicator2: e.target.value})} InputProps={{ style: { fontSize: '0.8rem' } }} />
                      </Grid>
                      <Grid item xs={12} md={4}>
                        <Typography variant="caption" style={{ fontWeight: "bold", display: "block", marginBottom: 4 }}>Indicador 3</Typography>
                        <TextField size="small" fullWidth variant="outlined" value={iaConfig.cardIndicator3} onChange={e => setIaConfig({...iaConfig, cardIndicator3: e.target.value})} InputProps={{ style: { fontSize: '0.8rem' } }} />
                      </Grid>
                    </Grid>
                  )}

                  <Box mt={6} mb={4}>
                    <Typography variant="overline" color="textSecondary" style={{ letterSpacing: 1 }}>CTA E RODAPÉ</Typography>
                    <Box mt={2}>
                      <Typography variant="subtitle2" style={{ fontWeight: "bold", marginBottom: 4 }}>Título da barra de destaque</Typography>
                      <TextField size="small" fullWidth variant="outlined" value={iaConfig.cardCtaTitle} onChange={e => setIaConfig({...iaConfig, cardCtaTitle: e.target.value})} InputProps={{ style: { fontSize: '0.8rem' } }} style={{ marginBottom: 16 }} />
                      
                      <Typography variant="subtitle2" style={{ fontWeight: "bold", marginBottom: 4 }}>Subtítulo da barra</Typography>
                      <TextField size="small" fullWidth variant="outlined" value={iaConfig.cardCtaSubtitle} onChange={e => setIaConfig({...iaConfig, cardCtaSubtitle: e.target.value})} InputProps={{ style: { fontSize: '0.8rem' } }} style={{ marginBottom: 16 }} />
                      
                      <Typography variant="subtitle2" style={{ fontWeight: "bold", marginBottom: 4 }}>Texto abaixo da barra (opcional)</Typography>
                      <TextField size="small" fullWidth variant="outlined" value={iaConfig.cardCtaTextBelow} onChange={e => setIaConfig({...iaConfig, cardCtaTextBelow: e.target.value})} InputProps={{ style: { fontSize: '0.8rem' } }} style={{ marginBottom: 16 }} />
                      
                      <Typography variant="subtitle2" style={{ fontWeight: "bold", marginBottom: 4 }}>Frase ao lado de "Válido até"</Typography>
                      <TextField size="small" fullWidth variant="outlined" value={iaConfig.cardFooterText} onChange={e => setIaConfig({...iaConfig, cardFooterText: e.target.value})} InputProps={{ style: { fontSize: '0.8rem' } }} style={{ marginBottom: 16 }} />
                      
                      <Box display="flex" gap={4} mb={2}>
                        <Box display="flex" alignItems="center">
                          <Switch color="primary" checked={iaConfig.cardShowValidUntil} onChange={e => setIaConfig({...iaConfig, cardShowValidUntil: e.target.checked})} />
                          <Typography variant="subtitle2" style={{ fontWeight: "bold" }}>"Válido até"</Typography>
                        </Box>
                        <Box display="flex" alignItems="center">
                          <Switch color="primary" checked={iaConfig.cardShowGeneratedAt} onChange={e => setIaConfig({...iaConfig, cardShowGeneratedAt: e.target.checked})} />
                          <Typography variant="subtitle2" style={{ fontWeight: "bold" }}>"Gerado em"</Typography>
                        </Box>
                      </Box>
                      
                      <Typography variant="subtitle2" style={{ fontWeight: "bold", marginBottom: 4 }}>Validade (dias)</Typography>
                      <TextField size="small" type="number" fullWidth variant="outlined" value={iaConfig.cardValidDays} onChange={e => setIaConfig({...iaConfig, cardValidDays: Number(e.target.value)})} InputProps={{ style: { fontSize: '0.8rem' } }} />
                    </Box>
                  </Box>

                  <Box mt={4}>
                    <Button variant="contained" color="primary" onClick={handleIaSave} style={{ padding: "6px 16px" }}>
                      Salvar
                    </Button>
                  </Box>
                </Box>
                </Grid>

                {/* Preview Column */}
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle1" style={{ fontWeight: "bold", marginBottom: 8 }}>Prévia</Typography>
                  <Typography variant="caption" color="textSecondary" style={{ display: "block", marginBottom: 24 }}>
                    Dados fictícios; no simulador entram nome, banco e valores reais.
                  </Typography>

                  {/* Preview Box - The Card */}
                  <Box style={{ backgroundColor: "#efeae2", padding: 32, borderRadius: 12, display: "flex", justifyContent: "center", border: "1px solid #1a5e4d" }}>
                    
                    <Box style={{ backgroundColor: "#FDFDFD", width: "100%", maxWidth: 450, borderRadius: 24, padding: 24, boxShadow: "0 10px 30px rgba(0,0,0,0.5)", border: "1px solid #e0e0e0" }}>
                      
                      {/* Top Header */}
                      <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={3}>
                        <Box>
                          <Typography style={{ color: "#2E7D32", fontWeight: "bold", fontSize: "0.7rem", letterSpacing: 1, textTransform: "uppercase" }}>
                            ✨ {iaConfig.cardTitle || "Simulação de sua proposta"} • CLT
                          </Typography>
                          <Typography style={{ color: "#111", fontWeight: 800, fontSize: "1.4rem", marginTop: 8 }}>
                            João da Silva
                          </Typography>
                          <Typography style={{ color: "#555", fontSize: "0.8rem", marginTop: 4 }}>
                            {iaConfig.cardSubtitle || "Condições da proposta"}{iaConfig.cardShowCompanyName ? ` ${iaConfig.companyName ? iaConfig.companyName.split(" ").slice(0, 2).join(" ") : "Consig Tech"}` : ""}
                          </Typography>
                        </Box>
                        {iaConfig.cardCustomLogo && iaConfig.cardLogoUrl ? (
                          <img src={iaConfig.cardLogoUrl} alt="Logo" style={{ height: 24, maxWidth: 80, objectFit: "contain" }} />
                        ) : (
                          <Box style={{ backgroundColor: "#f0f0f0", padding: "4px 8px", borderRadius: 8, fontWeight: "bold", fontSize: "0.8rem", color: "#111" }}>
                            {iaConfig.companyName ? iaConfig.companyName.split(" ").slice(0, 2).join(" ") : "Consig Tech"}
                          </Box>
                        )}
                      </Box>

                      {/* Indicators */}
                      {iaConfig.cardShowIndicators && (
                        <Box display="flex" flexWrap="wrap" gap={1} mb={3}>
                          <Box style={{ backgroundColor: "#E8F5E9", color: "#2E7D32", padding: "4px 12px", borderRadius: 16, fontSize: "0.75rem", display: "flex", alignItems: "center", gap: 6 }}>
                            <div style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: "#4CAF50" }}></div>
                            {iaConfig.cardIndicator1 || "Simulação disponível"}
                          </Box>
                          <Box style={{ backgroundColor: "#FFF8E1", color: "#F57F17", padding: "4px 12px", borderRadius: 16, fontSize: "0.75rem", display: "flex", alignItems: "center", gap: 6 }}>
                            <div style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: "#FFB300" }}></div>
                            {iaConfig.cardIndicator2 || "Carência de 2 meses"}
                          </Box>
                          <Box style={{ backgroundColor: "#E3F2FD", color: "#1565C0", padding: "4px 12px", borderRadius: 16, fontSize: "0.75rem", display: "flex", alignItems: "center", gap: 6 }}>
                            <div style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: "#2196F3" }}></div>
                            {iaConfig.cardIndicator3 || "Valor liberado imediatamente"}
                          </Box>
                        </Box>
                      )}

                      {/* Main Value Box */}
                      <Box style={{ border: "1px solid #E0E0E0", borderRadius: 12, padding: 16, marginBottom: 24 }}>
                        <Typography style={{ color: "#757575", fontSize: "0.75rem", fontWeight: "bold", letterSpacing: 1, textTransform: "uppercase", marginBottom: 8 }}>
                          {iaConfig.cardBadgeLabel || "VALOR SIMULADO"}
                        </Typography>
                        <Box display="flex" alignItems="baseline" gap={1}>
                          <Typography style={{ color: "#4CAF50", fontWeight: "bold", fontSize: "1.2rem" }}>R$</Typography>
                          <Typography style={{ color: "#000", fontWeight: 900, fontSize: "2.8rem", letterSpacing: -1 }}>25.000,00</Typography>
                        </Box>
                      </Box>

                      {/* Details Grid */}
                      <Grid container spacing={2} style={{ borderBottom: "2px solid #4CAF50", paddingBottom: 16, marginBottom: 16 }}>
                        <Grid item xs={4}>
                          <Typography style={{ color: "#4CAF50", fontSize: "0.7rem", fontWeight: "bold", textTransform: "uppercase" }}>PARCELA</Typography>
                          <Typography style={{ color: "#000", fontWeight: "bold", fontSize: "1rem", marginTop: 4 }}>R$ 540,20</Typography>
                          <Typography style={{ color: "#888", fontSize: "0.7rem" }}>sem surpresas</Typography>
                        </Grid>
                        <Grid item xs={4} style={{ borderLeft: "1px solid #eee", paddingLeft: 16 }}>
                          <Typography style={{ color: "#888", fontSize: "0.7rem", fontWeight: "bold", textTransform: "uppercase" }}>PRAZO</Typography>
                          <Typography style={{ color: "#000", fontWeight: "bold", fontSize: "1rem", marginTop: 4 }}>84 meses</Typography>
                          <Typography style={{ color: "#888", fontSize: "0.7rem" }}>no contrato</Typography>
                        </Grid>
                        <Grid item xs={4} style={{ borderLeft: "1px solid #eee", paddingLeft: 16 }}>
                          <Typography style={{ color: "#888", fontSize: "0.7rem", fontWeight: "bold", textTransform: "uppercase" }}>BANCO</Typography>
                          <Typography style={{ color: "#000", fontWeight: "bold", fontSize: "1rem", marginTop: 4 }}>Banco Pan</Typography>
                          <Typography style={{ color: "#888", fontSize: "0.7rem" }}>Parceiro confiável</Typography>
                        </Grid>
                      </Grid>

                      {/* CTA Button */}
                      <Box style={{ backgroundColor: "#65D03B", borderRadius: 12, padding: 16, color: "#fff", display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
                        <div style={{ width: 8, height: 8, backgroundColor: "#fff", transform: "rotate(45deg)" }}></div>
                        <Box>
                          <Typography style={{ fontWeight: "bold", fontSize: "0.9rem" }}>{iaConfig.cardCtaTitle}</Typography>
                          <Typography style={{ fontSize: "0.75rem", opacity: 0.9 }}>{iaConfig.cardCtaSubtitle}</Typography>
                        </Box>
                      </Box>

                      {/* Footer */}
                      {iaConfig.cardCtaTextBelow && (
                        <Typography style={{ color: "#888", fontSize: "0.7rem", marginBottom: 4 }}>{iaConfig.cardCtaTextBelow}</Typography>
                      )}
                      {iaConfig.cardShowValidUntil && (
                        <Box display="flex" alignItems="center" gap={1}>
                          <div style={{ width: 4, height: 4, backgroundColor: "#D32F2F", borderRadius: "50%" }}></div>
                          <Typography style={{ color: "#D32F2F", fontSize: "0.7rem", fontWeight: "bold" }}>
                            Válido até 09/07/2026
                          </Typography>
                          <Typography style={{ color: "#aaa", fontSize: "0.7rem" }}>- {iaConfig.cardFooterText}</Typography>
                        </Box>
                      )}
                      {iaConfig.cardShowGeneratedAt && (
                        <Typography style={{ color: "#aaa", fontSize: "0.6rem", textAlign: "right", marginTop: 8 }}>
                          Gerado em 08/07/2026, 14:40
                        </Typography>
                      )}

                    </Box>
                  </Box>
                </Grid>
              </Grid>
            </Box>
          </TabPanel>
        </Paper>
      </Container>

      {/* Modal Criar Produto */}
      <Dialog open={isAddProductModalOpen} onClose={() => setIsAddProductModalOpen(false)}>
        <DialogTitle>Novo Produto</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" gutterBottom>
            Crie um novo produto para definir regras e prioridades de bancos específicas. (ex: "FGTS", "CLT").
          </Typography>
          <TextField
            label="Nome do Produto"
            variant="outlined"
            fullWidth
            margin="normal"
            value={newProductName}
            onChange={(e) => setNewProductName(e.target.value)}
            autoFocus
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsAddProductModalOpen(false)}>Cancelar</Button>
          <Button onClick={handleCreateProduct} color="primary" variant="contained">Criar</Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default AIConfig;
