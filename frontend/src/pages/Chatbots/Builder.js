import React, { useState, useCallback, useEffect, useRef } from "react";
import { useParams, useHistory } from "react-router-dom";
import ReactFlow, {
  addEdge,
  MiniMap,
  Controls,
  Background,
  Handle,
  Position,
} from "react-flow-renderer";
import {
  Button,
  Paper,
  Typography,
  makeStyles,
  useTheme,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Divider,
  Drawer,
  IconButton,
  Box,
  Avatar,
  Chip,
  FormControlLabel,
  Switch,
  Menu,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from "@material-ui/core";
import PlayArrowIcon from "@material-ui/icons/PlayArrow";
import CloseIcon from "@material-ui/icons/Close";
import SendIcon from "@material-ui/icons/Send";
import AddIcon from "@material-ui/icons/Add";
import UndoIcon from "@material-ui/icons/Undo";
import RedoIcon from "@material-ui/icons/Redo";
import FileCopyIcon from "@material-ui/icons/FileCopy";
import WarningIcon from "@material-ui/icons/Warning";
import CheckCircleIcon from "@material-ui/icons/CheckCircle";
import api from "../../services/api";
import { toast } from "react-toastify";
import useQueues from "../../hooks/useQueues";

const useStyles = makeStyles((theme) => ({
  root: {
    display: "flex",
    flexDirection: "column",
    height: "calc(100vh - 64px)",
    width: "100%"
  },
  content: {
    display: "flex",
    flex: 1,
    overflow: "hidden"
  },
  topBar: {
    height: 60,
    borderBottom: `1px solid ${theme.palette.divider}`,
    display: "flex",
    alignItems: "center",
    padding: "0 20px",
    backgroundColor: theme.palette.background.paper,
    gap: 20,
    zIndex: 10
  },
  simulatorDrawer: {
    width: 350,
    padding: 20,
    display: "flex",
    flexDirection: "column",
    backgroundColor: theme.palette.type === "dark" ? "#111b21" : "#efeae2" // WhatsApp web background color
  },
  chatMessageContainer: {
    display: "flex",
    flexDirection: "column",
    flexGrow: 1,
    overflowY: "auto",
    padding: 10,
    gap: 10
  },
  chatBubbleBot: {
    backgroundColor: theme.palette.type === "dark" ? "#202c33" : "#fff",
    color: theme.palette.text.primary,
    padding: 10,
    borderRadius: "0 8px 8px 8px",
    maxWidth: "85%",
    boxShadow: "0 1px 1px rgba(0,0,0,0.1)",
    fontSize: "0.9rem"
  },
  chatBubbleUser: {
    backgroundColor: theme.palette.type === "dark" ? "#005c4b" : "#d9fdd3",
    color: theme.palette.text.primary,
    padding: 10,
    borderRadius: "8px 0 8px 8px",
    alignSelf: "flex-end",
    maxWidth: "85%",
    boxShadow: "0 1px 1px rgba(0,0,0,0.1)",
    fontSize: "0.9rem"
  },
  chatBubbleSystem: {
    backgroundColor: theme.palette.type === "dark" ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)",
    padding: "5px 12px",
    borderRadius: "15px",
    alignSelf: "center",
    fontSize: "0.75rem",
    color: theme.palette.type === "dark" ? "#aaa" : "#555",
    margin: "10px 0"
  },
  sidebar: {
    width: 300,
    padding: theme.spacing(2),
    display: "flex",
    flexDirection: "column",
    gap: theme.spacing(2),
    borderRight: "1px solid #ccc",
    overflowY: "auto",
  },
  flowWrapper: {
    flex: 1,
    position: "relative",
    height: "100%"
  },
  nodeItem: {
    padding: theme.spacing(1),
    border: `1px solid ${theme.palette.divider}`,
    borderRadius: 4,
    cursor: "grab",
    textAlign: "center",
    backgroundColor: theme.palette.background.paper
  },
  customNode: {
    padding: 10,
    borderRadius: 5,
    border: `1px solid ${theme.palette.divider}`,
    backgroundColor: theme.palette.background.paper,
    minWidth: 150,
  },
  nodeHeader: {
    fontSize: 12,
    fontWeight: "bold",
    marginBottom: 5,
    borderBottom: `1px solid ${theme.palette.divider}`,
    paddingBottom: 5
  }
}));

// --- Custom Nodes ---

export const HandleMenuContext = React.createContext();

const StartNode = ({ id, data }) => {
  const openHandleMenu = React.useContext(HandleMenuContext);
  const theme = useTheme();
  return (
  <div style={{ padding: 10, borderRadius: 5, border: "2px solid #4caf50", backgroundColor: theme.palette.type === 'dark' ? '#1b5e20' : '#e8f5e9' }}>
    <strong>Início do Bot</strong>
    <Handle type="source" position={Position.Bottom} onClick={(e) => openHandleMenu(e, id, null)} style={{ cursor: "pointer" }} />
  </div>
)};

const TextNode = ({ id, data, selected }) => {
  const openHandleMenu = React.useContext(HandleMenuContext);
  const theme = useTheme();
  return (
  <div style={{ padding: 10, borderRadius: 5, border: selected ? "2px solid #2196f3" : `1px solid ${theme.palette.divider}`, backgroundColor: theme.palette.background.paper, minWidth: 150 }}>
    <Handle type="target" position={Position.Top} />
    <div style={{ fontSize: 12, fontWeight: "bold" }}>Mensagem de Texto</div>
    <div style={{ fontSize: 10, marginTop: 5, color: theme.palette.text.secondary }}>{data.text ? (data.text.substring(0, 20) + "...") : "Vazio"}</div>
    <Handle type="source" position={Position.Bottom} onClick={(e) => openHandleMenu(e, id, null)} style={{ cursor: "pointer" }} />
  </div>
)};

const MenuNode = ({ id, data, selected }) => {
  const openHandleMenu = React.useContext(HandleMenuContext);
  const theme = useTheme();
  const options = data.options || [];
  return (
    <div style={{ padding: 10, borderRadius: 5, border: selected ? "2px solid #2196f3" : `1px solid ${theme.palette.divider}`, backgroundColor: theme.palette.background.paper, minWidth: 150 }}>
      <Handle type="target" position={Position.Top} />
      <div style={{ fontSize: 12, fontWeight: "bold" }}>Menu de Opções</div>
      <div style={{ fontSize: 10, marginTop: 5, marginBottom: 5 }}>Opções:</div>
      {options.map((opt, index) => (
        <div key={index} style={{ position: "relative", padding: "6px 0", fontSize: 11, textAlign: "left", paddingRight: 10, borderBottom: `1px solid ${theme.palette.divider}` }}>
          {opt}
          <Handle
            type="source"
            position={Position.Right}
            id={`option_${index}`}
            onClick={(e) => openHandleMenu(e, id, `option_${index}`)}
            style={{ top: "50%", right: -10, cursor: "pointer" }}
          />
        </div>
      ))}
      {options.length === 0 && (
        <div style={{ fontSize: 10, color: theme.palette.text.secondary }}>Nenhuma opção</div>
      )}
    </div>
  );
};

const AINode = ({ data, selected }) => {
  const theme = useTheme();
  return (
  <div style={{ padding: 10, borderRadius: 5, border: selected ? "2px solid #9c27b0" : `1px solid ${theme.palette.divider}`, backgroundColor: theme.palette.type === 'dark' ? '#4a148c' : '#f3e5f5', minWidth: 150 }}>
    <Handle type="target" position={Position.Top} />
    <div style={{ fontSize: 12, fontWeight: "bold", color: theme.palette.type === 'dark' ? '#e1bee7' : '#9c27b0' }}>Enviar para IA</div>
  </div>
)};

const QueueNode = ({ data, selected }) => {
  const theme = useTheme();
  return (
  <div style={{ padding: 10, borderRadius: 5, border: selected ? "2px solid #ff9800" : `1px solid ${theme.palette.divider}`, backgroundColor: theme.palette.type === 'dark' ? '#e65100' : '#fff3e0', minWidth: 150 }}>
    <Handle type="target" position={Position.Top} />
    <div style={{ fontSize: 12, fontWeight: "bold", color: theme.palette.type === 'dark' ? '#ffe0b2' : '#e65100' }}>Transferir para Fila</div>
    <div style={{ fontSize: 10, marginTop: 5 }}>{data.queueName || "Selecione..."}</div>
  </div>
)};

const DelayNode = ({ id, data, selected }) => {
  const openHandleMenu = React.useContext(HandleMenuContext);
  const theme = useTheme();
  return (
  <div style={{ padding: 10, borderRadius: 5, border: selected ? "2px solid #00bcd4" : `1px solid ${theme.palette.divider}`, backgroundColor: theme.palette.type === 'dark' ? '#006064' : '#e0f7fa', minWidth: 150 }}>
    <Handle type="target" position={Position.Top} />
    <div style={{ fontSize: 12, fontWeight: "bold", color: theme.palette.type === 'dark' ? '#b2ebf2' : '#006064' }}>Aguardar</div>
    <div style={{ fontSize: 10, marginTop: 5 }}>{data.delay || 0} segundos</div>
    <Handle type="source" position={Position.Bottom} onClick={(e) => openHandleMenu(e, id, null)} style={{ cursor: "pointer" }} />
  </div>
)};

const nodeTypes = {
  startNode: StartNode,
  textNode: TextNode,
  menuNode: MenuNode,
  aiNode: AINode,
  queueNode: QueueNode,
  delayNode: DelayNode
};

let idCounter = 0;
const getId = () => `node_${idCounter++}`;

const ChatbotBuilder = () => {
  const classes = useStyles();
  const theme = useTheme();
  const { id } = useParams();
  const history = useHistory();
  const reactFlowWrapper = useRef(null);

  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [reactFlowInstance, setReactFlowInstance] = useState(null);
  const [chatbot, setChatbot] = useState(null);
  const saveTimeoutRef = useRef(null);

  const [selectedNode, setSelectedNode] = useState(null);
  const { findAll: findAllQueues } = useQueues();
  const [queues, setQueues] = useState([]);

  // New States for ToolBar & Simulator
  const [whatsapps, setWhatsapps] = useState([]);
  const [chatbots, setChatbots] = useState([]);
  const [selectedWhatsapps, setSelectedWhatsapps] = useState([]);
  const [simulatorOpen, setSimulatorOpen] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);
  const [currentNodeId, setCurrentNodeId] = useState("start");
  const [simulatorInputText, setSimulatorInputText] = useState("");
  const [handleMenu, setHandleMenu] = useState({ open: false, anchorEl: null, sourceNodeId: null, sourceHandleId: null });

  const [newChatbotModalOpen, setNewChatbotModalOpen] = useState(false);
  const [newChatbotName, setNewChatbotName] = useState("");
  const [saveStatus, setSaveStatus] = useState("idle");
  const [validationDialogOpen, setValidationDialogOpen] = useState(false);
  const [validationErrors, setValidationErrors] = useState([]);

  const undoStackRef = useRef([]);
  const redoStackRef = useRef([]);
  const nodesRef = useRef(nodes);
  const edgesRef = useRef(edges);
  nodesRef.current = nodes;
  edgesRef.current = edges;
  const MAX_UNDO = 30;

  const pushToUndoStack = () => {
    const snapshot = {
      nodes: JSON.parse(JSON.stringify(nodesRef.current)),
      edges: JSON.parse(JSON.stringify(edgesRef.current))
    };
    undoStackRef.current = [...undoStackRef.current.slice(-MAX_UNDO + 1), snapshot];
    redoStackRef.current = [];
  };

  const handleUndo = () => {
    if (undoStackRef.current.length === 0) return;
    const currentSnapshot = {
      nodes: JSON.parse(JSON.stringify(nodesRef.current)),
      edges: JSON.parse(JSON.stringify(edgesRef.current))
    };
    redoStackRef.current = [...redoStackRef.current, currentSnapshot];
    const prev = undoStackRef.current[undoStackRef.current.length - 1];
    undoStackRef.current = undoStackRef.current.slice(0, -1);
    setNodes(prev.nodes);
    setEdges(prev.edges);
    setSelectedNode(null);
    triggerAutoSave();
  };

  const handleRedo = () => {
    if (redoStackRef.current.length === 0) return;
    const currentSnapshot = {
      nodes: JSON.parse(JSON.stringify(nodesRef.current)),
      edges: JSON.parse(JSON.stringify(edgesRef.current))
    };
    undoStackRef.current = [...undoStackRef.current, currentSnapshot];
    const next = redoStackRef.current[redoStackRef.current.length - 1];
    redoStackRef.current = redoStackRef.current.slice(0, -1);
    setNodes(next.nodes);
    setEdges(next.edges);
    setSelectedNode(null);
    triggerAutoSave();
  };

  const handleDuplicateNode = () => {
    if (!selectedNode || selectedNode.id === "start") return;
    pushToUndoStack();
    const newId = getId();
    const newNode = {
      ...selectedNode,
      id: newId,
      position: {
        x: selectedNode.position.x + 50,
        y: selectedNode.position.y + 80
      },
      data: JSON.parse(JSON.stringify(selectedNode.data))
    };
    setNodes(nds => nds.concat(newNode));
    triggerAutoSave();
    toast.success("Nó duplicado!");
  };

  const validateFlow = () => {
    const errors = [];
    const startNode = nodes.find(n => n.id === "start" || n.type === "startNode");
    if (!startNode) {
      errors.push({ type: "error", text: "Nó de Início não encontrado." });
    }
    
    const connectedTargets = new Set(edges.map(e => e.target));
    
    nodes.forEach(n => {
      if (n.id === "start" || n.type === "startNode") return;
      if (!connectedTargets.has(n.id)) {
        const typeName = n.type === "textNode" ? "Mensagem de Texto" : n.type === "menuNode" ? "Menu" : n.type === "queueNode" ? "Transferir para Fila" : n.type === "delayNode" ? "Espera" : n.type === "aiNode" ? "Enviar para IA" : n.type;
        let idText = "";
        if ((n.type === "textNode" || n.type === "menuNode") && n.data.text) {
          idText = ` ("${n.data.text.substring(0, 20)}...")`;
        }
        errors.push({ type: "warning", text: `Bloco de ${typeName}${idText} está solto no fluxo (sem conexão de entrada).` });
      }
    });

    nodes.forEach(n => {
      if (n.type === "textNode" && (!n.data.text || !n.data.text.trim())) {
        errors.push({ type: "warning", text: `Um bloco de Mensagem de Texto está vazio (precisa de conteúdo).` });
      }
      if (n.type === "queueNode" && !n.data.queueId) {
        errors.push({ type: "warning", text: `Um bloco de Transferir para Fila não possui uma fila selecionada.` });
      }
      if (n.type === "menuNode") {
        const options = n.data.options || [];
        options.forEach((opt, idx) => {
          if (!opt.trim()) return; // ignora linhas em branco
          const hasEdge = edges.some(e => e.source === n.id && e.sourceHandle === `option_${idx}`);
          if (!hasEdge) {
            let idText = "";
            if (n.data.text) {
              idText = ` (intro: "${n.data.text.substring(0, 15)}...")`;
            }
            errors.push({ type: "warning", text: `No bloco Menu${idText}, a opção "${opt.trim()}" está sem conexão para o próximo passo.` });
          }
        });
      }
    });
    return errors;
  };

  const handleTestWithValidation = () => {
    const errors = validateFlow();
    if (errors.length > 0) {
      setValidationErrors(errors);
      setValidationDialogOpen(true);
    } else {
      startSimulator();
    }
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      const target = e.target;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) return;
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      }
      if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'Z' && e.shiftKey))) {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nodes, edges]);

  const openHandleMenu = (e, nodeId, handleId) => {
    e.stopPropagation();
    setHandleMenu({ open: true, anchorEl: e.currentTarget, sourceNodeId: nodeId, sourceHandleId: handleId });
  };
  
  const closeHandleMenu = () => {
    setHandleMenu({ open: false, anchorEl: null, sourceNodeId: null, sourceHandleId: null });
  };

  const handleAddNodeFromMenu = (type) => {
    if (!handleMenu.sourceNodeId) return;
    
    const sourceNode = nodes.find(n => n.id === handleMenu.sourceNodeId);
    if (!sourceNode) return;

    const position = {
      x: sourceNode.position.x + (handleMenu.sourceHandleId ? 250 : 0),
      y: sourceNode.position.y + (handleMenu.sourceHandleId ? 0 : 150)
    };

    const newNodeId = getId();
    const newNode = {
      id: newNodeId,
      type,
      position,
      data: { text: "", options: [] }
    };

    const newEdge = {
      id: `e_${handleMenu.sourceNodeId}-${handleMenu.sourceHandleId || 'bottom'}-${newNodeId}`,
      source: handleMenu.sourceNodeId,
      sourceHandle: handleMenu.sourceHandleId || null,
      target: newNodeId,
      targetHandle: null
    };

    pushToUndoStack();
    setNodes(nds => nds.concat(newNode));
    setEdges((eds) => addEdge(newEdge, eds));
    
    triggerAutoSave();
    closeHandleMenu();
  };

  useEffect(() => {
    fetchChatbot();
    loadQueues();
    loadWhatsappsAndChatbots();
  }, [id]);

  const loadWhatsappsAndChatbots = async () => {
    try {
      const [whatsRes, chatRes] = await Promise.all([
        api.get("/whatsapp"),
        api.get("/chatbots")
      ]);
      setWhatsapps(whatsRes.data || []);
      setChatbots(chatRes.data || []);
      
      const activeWhatsapps = (whatsRes.data || []).filter(w => w.chatbotId === parseInt(id)).map(w => w.id);
      setSelectedWhatsapps(activeWhatsapps);
    } catch (err) {
      toast.error("Erro ao carregar lista de chatbots/conexões");
    }
  };

  const handleWhatsappChange = async (event) => {
    const newSelected = event.target.value;
    setSelectedWhatsapps(newSelected);
    
    try {
      for (const w of whatsapps) {
        if (newSelected.includes(w.id) && w.chatbotId !== parseInt(id)) {
          await api.put(`/whatsapp/${w.id}`, { chatbotId: parseInt(id) });
        } else if (!newSelected.includes(w.id) && w.chatbotId === parseInt(id)) {
          await api.put(`/whatsapp/${w.id}`, { chatbotId: null });
        }
      }
      toast.success("Conexões atualizadas!");
      loadWhatsappsAndChatbots();
    } catch(err) {
      toast.error("Erro ao vincular conexão");
    }
  };

  const handleChatbotChange = async (event) => {
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    await handleSaveFlow(true);
    history.push(`/chatbots/${event.target.value}/builder`);
  };

  const triggerAutoSave = () => {
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    setSaveStatus("saving");
    saveTimeoutRef.current = setTimeout(() => {
      handleSaveFlow(true);
    }, 1500);
  };

  const handleCreateChatbot = async () => {
    if (!newChatbotName.trim()) {
      toast.error("O nome é obrigatório");
      return;
    }
    try {
      const { data } = await api.post("/chatbots", {
        name: newChatbotName,
        flowData: "{}",
        active: true
      });
      toast.success("Fluxo criado com sucesso!");
      setNewChatbotModalOpen(false);
      setNewChatbotName("");
      
      // Auto save current if necessary, but history.push triggers unmount
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      await handleSaveFlow(true);
      history.push(`/chatbots/${data.id}/builder`);
    } catch (err) {
      toast.error("Erro ao criar fluxo");
    }
  };

  const startSimulator = () => {
    setChatHistory([{ type: "system", text: "Simulação Iniciada" }]);
    setCurrentNodeId("start");
    setSimulatorOpen(true);
    setTimeout(() => {
      traverseFlow("start");
    }, 500);
  };

  const traverseFlow = (nodeId, optionIndex = null) => {
    if (!reactFlowInstance) return;
    const flowObject = reactFlowInstance.toObject();
    const elements = flowObject.elements || [];
    const currentNodes = elements.filter(e => !e.source);
    const currentEdges = elements.filter(e => e.source);
    
    let nextEdges = currentEdges.filter(e => e.source === nodeId);
    if (optionIndex !== null) {
      nextEdges = nextEdges.filter(e => e.sourceHandle === `option_${optionIndex}`);
    }

    if (nextEdges.length === 0) {
      setChatHistory(prev => [...prev, { type: "system", text: "Fluxo Finalizado (Fim da linha)" }]);
      return;
    }

    const nextNodeId = nextEdges[0].target;
    const nextNode = currentNodes.find(n => n.id === nextNodeId);
    
    if (!nextNode) return;
    
    setCurrentNodeId(nextNodeId);

    if (nextNode.type === "textNode") {
      setChatHistory(prev => [...prev, { type: "bot", text: nextNode.data.text || "Vazio" }]);
      if (nextNode.data.waitForReply) {
        setChatHistory(prev => [...prev, { type: "system", text: "Aguardando resposta do usuário..." }]);
      } else {
        setTimeout(() => traverseFlow(nextNodeId), 1500);
      }
    } else if (nextNode.type === "menuNode") {
      setChatHistory(prev => [...prev, { type: "bot", text: nextNode.data.text || "Menu de Opções", options: nextNode.data.options || [], nodeId: nextNodeId }]);
    } else if (nextNode.type === "delayNode") {
      setChatHistory(prev => [...prev, { type: "system", text: `Aguardando ${nextNode.data.delay || 0} segundos...` }]);
      setTimeout(() => traverseFlow(nextNodeId), (nextNode.data.delay || 0) * 1000);
    } else if (nextNode.type === "queueNode") {
      setChatHistory(prev => [...prev, { type: "system", text: `Transferindo para fila: ${nextNode.data.queueName || "Desconhecida"}` }]);
    } else if (nextNode.type === "aiNode") {
      setChatHistory(prev => [...prev, { type: "system", text: `Enviando para Inteligência Artificial` }]);
    }
  };

  const handleSimulatorOptionClick = (nodeId, optionIndex, optText) => {
    setChatHistory(prev => [...prev, { type: "user", text: optText }]);
    setTimeout(() => {
      traverseFlow(nodeId, optionIndex);
    }, 500);
  };

  const handleSimulatorTextSend = () => {
    if (!simulatorInputText.trim()) return;
    const text = simulatorInputText;
    setSimulatorInputText("");
    setChatHistory(prev => [...prev, { type: "user", text }]);
    setTimeout(() => {
      traverseFlow(currentNodeId);
    }, 500);
  };

  const loadQueues = async () => {
    const list = await findAllQueues();
    setQueues(list);
  };

  const fetchChatbot = async () => {
    try {
      const { data } = await api.get(`/chatbots/${id}`);
      setChatbot(data);
      if (data.flowData) {
        const flow = JSON.parse(data.flowData);
        if (flow) {
          const loadedNodes = flow.nodes || [];

          // Garante que sempre exista um nó de Início. Se foi apagado, recria.
          const hasStart = loadedNodes.some(n => n.type === "startNode");
          if (loadedNodes.length > 0 && !hasStart) {
            loadedNodes.unshift({
              id: "start",
              type: "startNode",
              position: { x: 250, y: 50 },
              data: {}
            });
          }

          setNodes(loadedNodes);
          setEdges(flow.edges || []);

          // update idCounter to avoid conflicts
          const highestId = loadedNodes.reduce((max, node) => {
             const num = parseInt(node.id.replace('node_', ''));
             return isNaN(num) ? max : (num > max ? num : max);
          }, 0);
          idCounter = highestId + 1;
        }
      }
      
      if (!data.flowData || data.flowData === "{}" || Object.keys(JSON.parse(data.flowData)).length === 0) {
        // Init empty flow with Start node
        setNodes([{
          id: "start",
          type: "startNode",
          position: { x: 250, y: 50 },
          data: {}
        }]);
      }

    } catch (err) {
      toast.error("Erro ao carregar chatbot");
    }
  };

  const onConnect = useCallback((params) => {
    pushToUndoStack();
    setEdges((eds) => addEdge(params, eds));
    triggerAutoSave();
  }, [setEdges, reactFlowInstance]);

  const onDragStart = (event, nodeType) => {
    event.dataTransfer.setData("application/reactflow", nodeType);
    event.dataTransfer.effectAllowed = "move";
  };

  const onDrop = useCallback(
    (event) => {
      event.preventDefault();

      const reactFlowBounds = reactFlowWrapper.current.getBoundingClientRect();
      const type = event.dataTransfer.getData("application/reactflow");

      if (typeof type === "undefined" || !type) {
        return;
      }

      const position = reactFlowInstance.project({
        x: event.clientX - reactFlowBounds.left,
        y: event.clientY - reactFlowBounds.top,
      });

      const newNode = {
        id: getId(),
        type,
        position,
        data: { text: "", options: [] },
      };

      pushToUndoStack();
      setNodes((nds) => nds.concat(newNode));
      triggerAutoSave();
    },
    [reactFlowInstance, setNodes]
  );

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  const onElementsRemove = useCallback(
    (elementsToRemove) => {
      pushToUndoStack();
      // Nunca remover o nó de Início (startNode)
      const nodesToRemove = elementsToRemove.filter(
        e => !e.source && e.type !== "startNode"
      );
      const edgesToRemove = elementsToRemove.filter(e => e.source);

      setNodes((nds) => nds.filter(n => !nodesToRemove.find(r => r.id === n.id)));
      setEdges((eds) => eds.filter(e => !edgesToRemove.find(r => r.id === e.id)));
      triggerAutoSave();
    },
    [reactFlowInstance]
  );

  const onNodeClick = (event, node) => {
    setSelectedNode(node);
  };

  const onPaneClick = () => {
    setSelectedNode(null);
  };

  const handleSaveNodeData = (newData) => {
    setNodes((nds) =>
      nds.map((n) => {
        if (n.id === selectedNode.id) {
          n.data = { ...n.data, ...newData };
        }
        return n;
      })
    );
    setSelectedNode({ ...selectedNode, data: { ...selectedNode.data, ...newData } });
    triggerAutoSave();
  };

  const handleSaveFlow = async (silent = false) => {
    if (!reactFlowInstance) {
      setSaveStatus("idle");
      return;
    }
    
    try {
      const flowObject = reactFlowInstance.toObject();
      const elements = flowObject.elements || [];
      const currentNodes = elements.filter(e => !e.source);
      const currentEdges = elements.filter(e => e.source);
      
      const flowToSave = {
        nodes: currentNodes,
        edges: currentEdges
      };

      await api.put(`/chatbots/${id}`, {
        flowData: JSON.stringify(flowToSave)
      });
      
      if (!silent) toast.success("Fluxo salvo com sucesso!");
      setSaveStatus("saved");
      setTimeout(() => setSaveStatus("idle"), 2000);
    } catch (err) {
      console.error(err);
      if (!silent) toast.error("Erro ao salvar fluxo");
      setSaveStatus("idle");
    }
  };

  return (
    <div className={classes.root}>
      {/* Top Bar */}
      <div className={classes.topBar}>
        <FormControl variant="outlined" size="small" style={{ minWidth: 200 }}>
          <InputLabel>Fluxo Atual</InputLabel>
          <Select
            value={id || ""}
            onChange={handleChatbotChange}
            label="Fluxo Atual"
          >
            {chatbots.map(c => (
              <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl variant="outlined" size="small" style={{ minWidth: 300, marginLeft: 20 }}>
          <InputLabel>Conexões (WhatsApp)</InputLabel>
          <Select
            multiple
            value={selectedWhatsapps}
            onChange={handleWhatsappChange}
            label="Conexões (WhatsApp)"
            renderValue={(selected) => (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {selected.map((value) => {
                  const w = whatsapps.find(wh => wh.id === value);
                  return <Chip key={value} label={w ? w.name : value} size="small" />;
                })}
              </div>
            )}
          >
            {whatsapps.map(w => (
              <MenuItem key={w.id} value={w.id}>{w.name}</MenuItem>
            ))}
          </Select>
        </FormControl>

        <div style={{ display: "flex", alignItems: "center", marginLeft: 20, gap: 10 }}>
          <Tooltip title="Desfazer (Ctrl+Z)">
            <span>
              <IconButton 
                size="small" 
                onClick={handleUndo} 
                disabled={undoStackRef.current.length === 0}
              >
                <UndoIcon />
              </IconButton>
            </span>
          </Tooltip>
          
          <Tooltip title="Refazer (Ctrl+Y)">
            <span>
              <IconButton 
                size="small" 
                onClick={handleRedo}
                disabled={redoStackRef.current.length === 0}
              >
                <RedoIcon />
              </IconButton>
            </span>
          </Tooltip>

          <div style={{ marginLeft: 15, fontSize: "0.85rem", color: "#666", display: "flex", alignItems: "center", width: 80 }}>
            {saveStatus === "saving" && <span style={{ animation: "pulse 1.5s infinite" }}>Salvando...</span>}
            {saveStatus === "saved" && <span style={{ color: "#4caf50", display: "flex", alignItems: "center", gap: 4 }}><CheckCircleIcon fontSize="small" /> Salvo</span>}
          </div>
        </div>

        <div style={{ flexGrow: 1 }} />
        
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={() => setNewChatbotModalOpen(true)}
          style={{ marginRight: 10 }}
        >
          Novo Fluxo
        </Button>
        <Button
          variant="contained"
          color="primary"
          startIcon={<PlayArrowIcon />}
          onClick={handleTestWithValidation}
          style={{ marginRight: 10 }}
        >
          Testar Fluxo
        </Button>
      </div>

      {/* Simulator Drawer */}
      <Drawer anchor="right" open={simulatorOpen} onClose={() => setSimulatorOpen(false)}>
        <div className={classes.simulatorDrawer}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="h6">Simulador</Typography>
            <IconButton size="small" onClick={() => setSimulatorOpen(false)}>
              <CloseIcon />
            </IconButton>
          </Box>
          <div className={classes.chatMessageContainer}>
            {chatHistory.map((msg, index) => (
              <div key={index} className={
                msg.type === "bot" ? classes.chatBubbleBot :
                msg.type === "user" ? classes.chatBubbleUser :
                classes.chatBubbleSystem
              }>
                {msg.text}
                {msg.options && msg.options.length > 0 && (
                  <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 5 }}>
                    {msg.options.map((opt, i) => (
                      <Button
                        key={i}
                        variant="outlined"
                        size="small"
                        color="primary"
                        style={{ textTransform: "none", justifyContent: "flex-start", textAlign: "left" }}
                        onClick={() => handleSimulatorOptionClick(msg.nodeId, i, opt)}
                      >
                        {opt}
                      </Button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
          <div style={{ display: "flex", padding: "10px 0", borderTop: "1px solid #ccc", marginTop: 10 }}>
            <TextField
              variant="outlined"
              size="small"
              placeholder="Digite uma mensagem..."
              fullWidth
              value={simulatorInputText}
              onChange={(e) => setSimulatorInputText(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSimulatorTextSend()}
              style={{ backgroundColor: "#fff" }}
            />
            <IconButton color="primary" onClick={handleSimulatorTextSend}>
              <SendIcon />
            </IconButton>
          </div>
        </div>
      </Drawer>

      <div className={classes.content}>
        <Paper className={classes.sidebar} square>
          <Typography variant="h6">Blocos</Typography>
        <div className={classes.nodeItem} onDragStart={(e) => onDragStart(e, "textNode")} draggable>
          Texto
        </div>
        <div className={classes.nodeItem} onDragStart={(e) => onDragStart(e, "menuNode")} draggable>
          Menu (Opções)
        </div>
        <div className={classes.nodeItem} onDragStart={(e) => onDragStart(e, "queueNode")} draggable>
          Transferir para Fila
        </div>
        <div className={classes.nodeItem} onDragStart={(e) => onDragStart(e, "delayNode")} draggable>
          Tempo de Espera
        </div>
        <div className={classes.nodeItem} onDragStart={(e) => onDragStart(e, "aiNode")} draggable>
          Enviar para IA
        </div>

        <Divider style={{ margin: "20px 0" }} />

        {selectedNode && (
          <Button 
            variant="outlined" 
            color="primary" 
            startIcon={<FileCopyIcon />}
            onClick={handleDuplicateNode}
            disabled={selectedNode.id === "start"}
            fullWidth
            style={{ marginBottom: 15 }}
          >
            Duplicar Nó
          </Button>
        )}

        {selectedNode && selectedNode.type === "textNode" && (
          <div>
            <Typography variant="subtitle2">Configurar Mensagem</Typography>
            <TextField
              label="Texto"
              multiline
              rows={4}
              variant="outlined"
              fullWidth
              value={selectedNode.data.text || ""}
              onChange={(e) => handleSaveNodeData({ text: e.target.value })}
              style={{ marginTop: 10, marginBottom: 10 }}
            />
            <FormControlLabel
              control={
                <Switch
                  checked={!!selectedNode.data.waitForReply}
                  onChange={(e) => handleSaveNodeData({ waitForReply: e.target.checked })}
                  color="primary"
                />
              }
              label="Aguardar resposta do cliente?"
            />
          </div>
        )}

        {selectedNode && selectedNode.type === "menuNode" && (
          <div>
            <Typography variant="subtitle2">Configurar Menu</Typography>
             <TextField
              label="Texto de introdução"
              multiline
              rows={2}
              variant="outlined"
              fullWidth
              value={selectedNode.data.text || ""}
              onChange={(e) => handleSaveNodeData({ text: e.target.value })}
              style={{ marginTop: 10, marginBottom: 10 }}
            />
             <TextField
              label="Opções (uma por linha)"
              multiline
              rows={4}
              variant="outlined"
              fullWidth
              value={(selectedNode.data.options || []).join("\n")}
              onChange={(e) => handleSaveNodeData({ options: e.target.value.split("\n") })}
            />
            <Typography variant="caption" color="textSecondary" style={{ display: "block", marginTop: 10 }}>
              * Ligue as opções (pontinhos à direita do nó) aos próximos passos.
            </Typography>
          </div>
        )}

        {selectedNode && selectedNode.type === "queueNode" && (
          <div>
            <Typography variant="subtitle2">Transferir para a Fila</Typography>
            <FormControl variant="outlined" fullWidth style={{ marginTop: 10 }}>
              <InputLabel>Selecione a fila</InputLabel>
              <Select
                value={selectedNode.data.queueId || ""}
                onChange={(e) => {
                  const q = queues.find(q => q.id === e.target.value);
                  handleSaveNodeData({ queueId: e.target.value, queueName: q ? q.name : "" })
                }}
                label="Selecione a fila"
              >
                <MenuItem value={""}>Nenhuma</MenuItem>
                {queues.map(q => (
                  <MenuItem key={q.id} value={q.id}>{q.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </div>
        )}

        {selectedNode && selectedNode.type === "delayNode" && (
          <div>
            <Typography variant="subtitle2">Pausa (Tempo de espera)</Typography>
             <TextField
              label="Segundos"
              type="number"
              variant="outlined"
              fullWidth
              value={selectedNode.data.delay || 0}
              onChange={(e) => handleSaveNodeData({ delay: parseInt(e.target.value) || 0 })}
              style={{ marginTop: 10 }}
            />
          </div>
        )}

        <div style={{ flexGrow: 1 }} />
        <Button variant="contained" color="primary" onClick={handleSaveFlow}>
          Salvar Fluxo
        </Button>
      </Paper>

      <div className={classes.flowWrapper} ref={reactFlowWrapper}>
        <HandleMenuContext.Provider value={openHandleMenu}>
          <ReactFlow
            elements={[...nodes, ...edges]}
            onConnect={onConnect}
            onLoad={setReactFlowInstance}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onElementsRemove={onElementsRemove}
            onElementClick={onNodeClick}
            onPaneClick={onPaneClick}
            nodeTypes={nodeTypes}
            fitView
          >
            <Background color={theme.palette.type === 'dark' ? "#555" : "#aaa"} gap={16} />
            <Controls style={{ filter: theme.palette.type === 'dark' ? 'invert(100%)' : 'none' }} />
            <MiniMap 
              nodeColor={(n) => theme.palette.type === "dark" ? "#fff" : "#e2e2e2"}
              maskColor={theme.palette.type === "dark" ? "rgba(0, 0, 0, 0.6)" : "rgba(240, 240, 240, 0.6)"}
              style={{ backgroundColor: theme.palette.background.paper }}
            />
          </ReactFlow>
        </HandleMenuContext.Provider>
        
        <Menu
          anchorEl={handleMenu.anchorEl}
          keepMounted
          open={handleMenu.open}
          onClose={closeHandleMenu}
        >
          <MenuItem onClick={() => handleAddNodeFromMenu('textNode')}>Mensagem de Texto</MenuItem>
          <MenuItem onClick={() => handleAddNodeFromMenu('menuNode')}>Menu de Opções</MenuItem>
          <MenuItem onClick={() => handleAddNodeFromMenu('queueNode')}>Transferir para Fila</MenuItem>
          <MenuItem onClick={() => handleAddNodeFromMenu('delayNode')}>Tempo de Espera</MenuItem>
          <MenuItem onClick={() => handleAddNodeFromMenu('aiNode')}>Enviar para IA</MenuItem>
        </Menu>

        <Dialog open={newChatbotModalOpen} onClose={() => setNewChatbotModalOpen(false)}>
          <DialogTitle>Criar Novo Fluxo</DialogTitle>
          <DialogContent>
            <TextField
              autoFocus
              margin="dense"
              label="Nome do Fluxo"
              fullWidth
              variant="outlined"
              value={newChatbotName}
              onChange={(e) => setNewChatbotName(e.target.value)}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setNewChatbotModalOpen(false)} color="default">
              Cancelar
            </Button>
            <Button onClick={handleCreateChatbot} color="primary" variant="contained">
              Criar
            </Button>
          </DialogActions>
        </Dialog>

        {/* Validation Dialog */}
        <Dialog open={validationDialogOpen} onClose={() => setValidationDialogOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle style={{ display: "flex", alignItems: "center", gap: 10, color: "#f57c00" }}>
            <WarningIcon />
            Atenção: Problemas encontrados no fluxo
          </DialogTitle>
          <DialogContent>
            <Typography variant="body2" style={{ marginBottom: 15 }}>
              Foram encontrados alguns problemas que podem fazer o chatbot não funcionar corretamente:
            </Typography>
            <ul style={{ paddingLeft: 20, margin: 0, color: "#d32f2f" }}>
              {validationErrors.map((err, idx) => (
                <li key={idx} style={{ marginBottom: 5 }}>
                  <strong>{err.type === "error" ? "Erro" : "Aviso"}:</strong> {err.text}
                </li>
              ))}
            </ul>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setValidationDialogOpen(false)} color="default">
              Voltar e Corrigir
            </Button>
            <Button 
              onClick={() => {
                setValidationDialogOpen(false);
                startSimulator();
              }} 
              color="primary" 
              variant="contained"
            >
              Testar Mesmo Assim
            </Button>
          </DialogActions>
        </Dialog>

        {/* CSS for pulse animation */}
        <style>{`
          @keyframes pulse {
            0% { opacity: 1; }
            50% { opacity: 0.5; }
            100% { opacity: 1; }
          }
        `}</style>
      </div>
      </div>
    </div>
  );
};

export default ChatbotBuilder;
