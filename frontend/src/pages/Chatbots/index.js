import React, { useState, useEffect } from "react";
import { useHistory } from "react-router-dom";
import {
  Button,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Paper,
  Typography,
  IconButton,
  makeStyles,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Switch
} from "@material-ui/core";
import EditIcon from "@material-ui/icons/Edit";
import DeleteOutlineIcon from "@material-ui/icons/DeleteOutline";
import api from "../../services/api";
import { toast } from "react-toastify";

const useStyles = makeStyles((theme) => ({
  mainPaper: {
    flex: 1,
    padding: theme.spacing(2),
    margin: theme.spacing(2),
    overflowY: "scroll",
    ...theme.scrollbarStyles,
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: theme.spacing(2)
  }
}));

const Chatbots = () => {
  const classes = useStyles();
  const history = useHistory();
  const [chatbots, setChatbots] = useState([]);

  const [openDialog, setOpenDialog] = useState(false);
  const [newChatbotName, setNewChatbotName] = useState("");

  useEffect(() => {
    fetchChatbots();
  }, []);

  const fetchChatbots = async () => {
    try {
      const { data } = await api.get("/chatbots");
      setChatbots(data);
    } catch (err) {
      toast.error("Erro ao carregar chatbots.");
    }
  };

  const handleOpenDialog = () => {
    setNewChatbotName("");
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
  };

  const handleCreate = async () => {
    if (!newChatbotName.trim()) return;
    try {
      const { data } = await api.post("/chatbots", { name: newChatbotName, flowData: "{}" });
      handleCloseDialog();
      history.push(`/chatbots/${data.id}/builder`);
    } catch (err) {
      toast.error("Erro ao criar chatbot.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Deseja realmente excluir este chatbot?")) return;
    try {
      await api.delete(`/chatbots/${id}`);
      fetchChatbots();
      toast.success("Chatbot excluído.");
    } catch (err) {
      toast.error("Erro ao excluir.");
    }
  };

  const handleToggleActive = async (chatbot) => {
    try {
      await api.put(`/chatbots/${chatbot.id}`, { active: !chatbot.active });
      fetchChatbots();
      toast.success(chatbot.active ? "Chatbot desativado." : "Chatbot ativado.");
    } catch (err) {
      toast.error("Erro ao alterar status do chatbot.");
    }
  };

  return (
    <Paper className={classes.mainPaper}>
      <div className={classes.header}>
        <Typography variant="h5">Chatbots ({chatbots.length})</Typography>
        <Button variant="contained" color="primary" onClick={handleOpenDialog}>
          + Novo chatbot
        </Button>
      </div>

      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>NOME</TableCell>
            <TableCell>ATIVO</TableCell>
            <TableCell>AÇÕES</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {chatbots.map((chatbot) => (
            <TableRow key={chatbot.id}>
              <TableCell>{chatbot.name}</TableCell>
              <TableCell>
                <Switch
                  checked={chatbot.active}
                  onChange={() => handleToggleActive(chatbot)}
                  color="primary"
                />
              </TableCell>
              <TableCell>
                <IconButton size="small" onClick={() => history.push(`/chatbots/${chatbot.id}/builder`)}>
                  <EditIcon />
                </IconButton>
                <IconButton size="small" onClick={() => handleDelete(chatbot.id)}>
                  <DeleteOutlineIcon />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="xs" fullWidth>
        <DialogTitle>Novo Chatbot</DialogTitle>
        <DialogContent dividers>
          <TextField
            autoFocus
            margin="dense"
            label="Nome do Chatbot"
            type="text"
            fullWidth
            variant="outlined"
            value={newChatbotName}
            onChange={(e) => setNewChatbotName(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog} color="secondary">
            Cancelar
          </Button>
          <Button onClick={handleCreate} color="primary" variant="contained">
            Criar e Editar
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};

export default Chatbots;
