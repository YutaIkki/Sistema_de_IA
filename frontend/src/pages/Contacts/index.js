import React, { useState, useEffect, useReducer, useContext } from "react";
import openSocket from "../../services/socket-io";
import { toast } from "react-toastify";
import { useHistory } from "react-router-dom";

import { makeStyles } from "@material-ui/core/styles";
import Table from "@material-ui/core/Table";
import TableBody from "@material-ui/core/TableBody";
import TableCell from "@material-ui/core/TableCell";
import TableHead from "@material-ui/core/TableHead";
import TableRow from "@material-ui/core/TableRow";
import Paper from "@material-ui/core/Paper";
import Button from "@material-ui/core/Button";
import Avatar from "@material-ui/core/Avatar";
import WhatsAppIcon from "@material-ui/icons/WhatsApp";
import SearchIcon from "@material-ui/icons/Search";
import TextField from "@material-ui/core/TextField";
import InputAdornment from "@material-ui/core/InputAdornment";
import Typography from "@material-ui/core/Typography";
import Select from "@material-ui/core/Select";
import MenuItem from "@material-ui/core/MenuItem";
import InputLabel from "@material-ui/core/InputLabel";
import FormControl from "@material-ui/core/FormControl";
import Box from "@material-ui/core/Box";
import FilterListIcon from "@material-ui/icons/FilterList";

import IconButton from "@material-ui/core/IconButton";
import DeleteOutlineIcon from "@material-ui/icons/DeleteOutline";
import EditIcon from "@material-ui/icons/Edit";

import api from "../../services/api";
import TableRowSkeleton from "../../components/TableRowSkeleton";
import ContactModal from "../../components/ContactModal";
import ConfirmationModal from "../../components/ConfirmationModal/";

import { i18n } from "../../translate/i18n";
import MainHeader from "../../components/MainHeader";
import Title from "../../components/Title";
import MainHeaderButtonsWrapper from "../../components/MainHeaderButtonsWrapper";
import MainContainer from "../../components/MainContainer";
import toastError from "../../errors/toastError";
import { AuthContext } from "../../context/Auth/AuthContext";
import { WhatsAppsContext } from "../../context/WhatsApp/WhatsAppsContext";
import { Can } from "../../components/Can";

/* ── helper: convert date filter to ISO ── */
const getDateFromISO = (filter) => {
	const now = new Date()
	switch (filter) {
		case "today": {
			return now.toISOString().split("T")[0]
		}
		case "yesterday": {
			const d = new Date(now)
			d.setDate(d.getDate() - 1)
			return d.toISOString().split("T")[0]
		}
		case "week": {
			const d = new Date(now)
			d.setDate(d.getDate() - 7)
			return d.toISOString().split("T")[0]
		}
		case "month": {
			const d = new Date(now)
			d.setMonth(d.getMonth() - 1)
			return d.toISOString().split("T")[0]
		}
		default:
			return null
	}
}

const reducer = (state, action) => {
  if (action.type === "LOAD_CONTACTS") {
    const contacts = action.payload;
    const newContacts = [];

    contacts.forEach((contact) => {
      const contactIndex = state.findIndex((c) => c.id === contact.id);
      if (contactIndex !== -1) {
        state[contactIndex] = contact;
      } else {
        newContacts.push(contact);
      }
    });

    return [...state, ...newContacts];
  }

  if (action.type === "UPDATE_CONTACTS") {
    const contact = action.payload;
    const contactIndex = state.findIndex((c) => c.id === contact.id);

    if (contactIndex !== -1) {
      state[contactIndex] = contact;
      return [...state];
    } else {
      return [contact, ...state];
    }
  }

  if (action.type === "DELETE_CONTACT") {
    const contactId = action.payload;

    const contactIndex = state.findIndex((c) => c.id === contactId);
    if (contactIndex !== -1) {
      state.splice(contactIndex, 1);
    }
    return [...state];
  }

  if (action.type === "RESET") {
    return [];
  }
};

const useStyles = makeStyles((theme) => ({
  mainPaper: {
    flex: 1,
    padding: theme.spacing(2),
    margin: theme.spacing(1),
    overflowY: "scroll",
    ...theme.scrollbarStyles,
    borderRadius: "12px",
    boxShadow: theme.palette.type === "dark" 
      ? "0 4px 6px -1px rgba(0, 0, 0, 0.2), 0 2px 4px -1px rgba(0, 0, 0, 0.1)"
      : "0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)",
    border: "none",
    backgroundColor: theme.palette.background.paper,
  },
  searchInput: {
    backgroundColor: theme.palette.type === "dark" ? "rgba(255, 255, 255, 0.05)" : "#f9fafb",
    borderRadius: "8px",
    border: `1px solid ${theme.palette.type === "dark" ? "rgba(255, 255, 255, 0.1)" : "#e4e7ec"}`,
    padding: "4px 12px",
    "& .MuiInput-underline:before": {
      display: "none",
    },
    "& .MuiInput-underline:after": {
      display: "none",
    },
    "& input": {
      padding: "8px 0",
      fontSize: "0.9rem",
    }
  },
  tableHead: {
    backgroundColor: theme.palette.type === "dark" ? "rgba(255, 255, 255, 0.02)" : "#f9fafb",
  },
  tableCellHead: {
    fontWeight: 600,
    color: theme.palette.text.secondary,
    borderBottom: `1px solid ${theme.palette.divider}`,
    textTransform: "uppercase",
    fontSize: "0.75rem",
    letterSpacing: "0.05em",
  },
  tableRow: {
    transition: "background-color 0.2s ease",
    "&:hover": {
      backgroundColor: theme.palette.type === "dark" ? "rgba(255, 255, 255, 0.03)" : "#f9fafb",
    },
  },
  tableCell: {
    borderBottom: `1px solid ${theme.palette.divider}`,
    padding: "16px",
  },
  /* ---- Filter Bar ---- */
  filterBar: {
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap",
    gap: theme.spacing(2),
    padding: theme.spacing(2, 3),
    marginBottom: theme.spacing(3),
    borderRadius: "12px",
    backgroundColor: theme.palette.background.paper,
    boxShadow: theme.palette.type === "dark"
      ? "0 2px 8px rgba(0,0,0,.35)"
      : "0 2px 8px rgba(0,0,0,.06)",
  },
  formControl: {
    minWidth: 170,
    "& .MuiOutlinedInput-root": {
      borderRadius: "8px",
      fontSize: "0.875rem",
    },
    "& .MuiInputLabel-root": {
      fontSize: "0.8rem",
      fontWeight: 600,
      color: theme.palette.text.secondary,
    },
  },
  applyBtn: {
    marginLeft: "auto",
    borderRadius: "8px",
    textTransform: "none",
    fontWeight: 600,
    padding: "8px 24px",
  },
  actionButtons: {
    color: theme.palette.text.secondary,
    "&:hover": {
      backgroundColor: theme.palette.type === "dark" ? "rgba(255, 255, 255, 0.05)" : "#f3f4f6",
      color: theme.palette.text.primary,
    },
  },
  actionButton: {
    color: theme.palette.text.secondary,
    "&:hover": {
      backgroundColor: theme.palette.type === "dark" ? "rgba(255, 255, 255, 0.05)" : "#f3f4f6",
      color: theme.palette.text.primary,
    },
  },
  contactInfo: {
    display: "flex",
    flexDirection: "column",
  },
}));

const Contacts = () => {
  const classes = useStyles();
  const history = useHistory();

  const { user } = useContext(AuthContext);
  const { whatsApps } = useContext(WhatsAppsContext);

  const [loading, setLoading] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [searchParam, setSearchParam] = useState("");
  const [contacts, dispatch] = useReducer(reducer, []);
  const [selectedContactId, setSelectedContactId] = useState(null);
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [deletingContact, setDeletingContact] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [hasMore, setHasMore] = useState(false);

  /* ── dropdown data ── */
  const [queuesList, setQueuesList] = useState([]);
  const [tagsList, setTagsList] = useState([]);

  /* ── filter states ── */
  const [dateFilter, setDateFilter] = useState("");
  const [connectionFilter, setConnectionFilter] = useState("");
  const [queueFilter, setQueueFilter] = useState("");
  const [tagFilter, setTagFilter] = useState("");

  /* ── applied filters ── */
  const [appliedFilters, setAppliedFilters] = useState({
    dateFilter: "",
    connectionFilter: "",
    queueFilter: "",
    tagFilter: "",
  });

  useEffect(() => {
    const fetchDropdowns = async () => {
      try {
        const [queuesRes, tagsRes] = await Promise.all([
          api.get("/queue"),
          api.get("/tags"),
        ]);
        setQueuesList(queuesRes.data);
        setTagsList(tagsRes.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchDropdowns();
  }, []);

  useEffect(() => {
    dispatch({ type: "RESET" });
    setPageNumber(1);
  }, [searchParam, appliedFilters]);

  useEffect(() => {
    setLoading(true);
    const delayDebounceFn = setTimeout(() => {
      const fetchContacts = async () => {
        try {
          const params = { searchParam, pageNumber };
          
          const df = appliedFilters.dateFilter;
          if (df) {
            const dateISO = getDateFromISO(df);
            if (dateISO) {
              if (df === "today" || df === "yesterday") {
                params.date = dateISO;
              } else {
                params.dateFrom = dateISO;
              }
            }
          }

          if (appliedFilters.connectionFilter) {
            params.whatsapps = String(appliedFilters.connectionFilter);
          }
          if (appliedFilters.queueFilter) {
            params.queues = String(appliedFilters.queueFilter);
          }
          if (appliedFilters.tagFilter) {
            params.tags = String(appliedFilters.tagFilter);
          }

          const { data } = await api.get("/contacts/", { params });
          dispatch({ type: "LOAD_CONTACTS", payload: data.contacts });
          setHasMore(data.hasMore);
          setLoading(false);
        } catch (err) {
          toastError(err);
        }
      };
      fetchContacts();
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [searchParam, pageNumber, appliedFilters]);

  useEffect(() => {
    const socket = openSocket();

    socket.on("contact", (data) => {
      if (data.action === "update" || data.action === "create") {
        dispatch({ type: "UPDATE_CONTACTS", payload: data.contact });
      }

      if (data.action === "delete") {
        dispatch({ type: "DELETE_CONTACT", payload: +data.contactId });
      }
    });

    return () => {
      socket.off("contact");
    };
  }, []);

  const handleSearch = (event) => {
    setSearchParam(event.target.value.toLowerCase());
  };

  const getContactInfo = (contact, fieldName) => {
    const info = contact?.extraInfo?.find(i => i.name === fieldName);
    return info ? info.value : "-";
  };

  const handleOpenContactModal = () => {
    setSelectedContactId(null);
    setContactModalOpen(true);
  };

  const handleCloseContactModal = () => {
    setSelectedContactId(null);
    setContactModalOpen(false);
  };

  const handleSaveTicket = async (contactId) => {
    if (!contactId) return;
    setLoading(true);
    try {
      const { data: ticket } = await api.post("/tickets", {
        contactId: contactId,
        userId: user?.id,
        status: "open",
      });
      history.push(`/tickets/${ticket.id}`);
    } catch (err) {
      toastError(err);
    }
    setLoading(false);
  };

  const hadleEditContact = (contactId) => {
    setSelectedContactId(contactId);
    setContactModalOpen(true);
  };

  const handleDeleteContact = async (contactId) => {
    try {
      await api.delete(`/contacts/${contactId}`);
      toast.success(i18n.t("contacts.toasts.deleted"));
    } catch (err) {
      toastError(err);
    }
    setDeletingContact(null);
    setSearchParam("");
    setPageNumber(1);
  };

  const handleApplyFilters = () => {
    setAppliedFilters({
      dateFilter,
      connectionFilter,
      queueFilter,
      tagFilter,
    });
  };

  const handleimportContact = async () => {
    try {
      await api.post("/contacts/import");
      history.go(0);
    } catch (err) {
      toastError(err);
    }
  };

  const handleExportContacts = async () => {
    try {
      const { data } = await api.get("/contacts/", {
        params: {
          searchParam,
          exportContact: "true",
          ...appliedFilters
        },
      });
      const contactsToExport = data.contacts;
      
      // Coletar todos os nomes de campos extras únicos
      const extraFieldNames = new Set();
      contactsToExport.forEach(contact => {
        if (contact.extraInfo) {
          contact.extraInfo.forEach(info => extraFieldNames.add(info.name));
        }
      });
      const extraFieldsArray = Array.from(extraFieldNames);
      
      const header = ["Nome", "Número", "Email", ...extraFieldsArray];
      const csvData = contactsToExport.map(contact => {
        const row = [
          `"${contact.name || ""}"`, 
          `="${contact.number || ""}"`, 
          `"${contact.email || ""}"`
        ];
        
        extraFieldsArray.forEach(field => {
          const info = contact.extraInfo?.find(i => i.name === field);
          row.push(`"${info ? info.value : ""}"`);
        });

        return row.join(";");
      });
      
      const csvContent = "\ufeff" + [header.join(";"), ...csvData].join("\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "contatos.csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      toastError(err);
    }
  };

  const loadMore = () => {
    setPageNumber((prevState) => prevState + 1);
  };

  const handleScroll = (e) => {
    if (!hasMore || loading) return;
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    if (scrollHeight - (scrollTop + 100) < clientHeight) {
      loadMore();
    }
  };

  return (
    <MainContainer className={classes.mainContainer}>
      <ContactModal
        open={contactModalOpen}
        onClose={handleCloseContactModal}
        aria-labelledby="form-dialog-title"
        contactId={selectedContactId}
      ></ContactModal>
      <ConfirmationModal
        title={
          deletingContact
            ? `${i18n.t("contacts.confirmationModal.deleteTitle")} ${
                deletingContact.name
              }?`
            : `${i18n.t("contacts.confirmationModal.importTitlte")}`
        }
        open={confirmOpen}
        onClose={setConfirmOpen}
        onConfirm={(e) =>
          deletingContact
            ? handleDeleteContact(deletingContact.id)
            : handleimportContact()
        }
      >
        {deletingContact
          ? `${i18n.t("contacts.confirmationModal.deleteMessage")}`
          : `${i18n.t("contacts.confirmationModal.importMessage")}`}
      </ConfirmationModal>
      <MainHeader>
        <Title>{i18n.t("contacts.title")}</Title>
        <MainHeaderButtonsWrapper>
          <TextField
            placeholder={i18n.t("contacts.searchPlaceholder")}
            type="search"
            value={searchParam}
            onChange={handleSearch}
            className={classes.searchInput}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon style={{ color: "gray" }} />
                </InputAdornment>
              ),
            }}
          />
          <Button
            variant="outlined"
            color="primary"
            onClick={handleExportContacts}
            style={{ borderRadius: "8px", textTransform: "none", fontWeight: 600 }}
          >
            Exportar
          </Button>
          <Button
            variant="outlined"
            color="primary"
            onClick={(e) => setConfirmOpen(true)}
            style={{ borderRadius: "8px", textTransform: "none", fontWeight: 600 }}
          >
            {i18n.t("contacts.buttons.import")}
          </Button>
          <Button
            variant="contained"
            color="primary"
            onClick={handleOpenContactModal}
            style={{ borderRadius: "8px", textTransform: "none", fontWeight: 600 }}
          >
            {i18n.t("contacts.buttons.add")}
          </Button>
        </MainHeaderButtonsWrapper>
      </MainHeader>

      {/* ── Filter Bar ── */}
      <Box className={classes.filterBar}>
        <FormControl variant="outlined" size="small" className={classes.formControl}>
          <InputLabel>Data de Criação</InputLabel>
          <Select
            value={dateFilter}
            onChange={e => setDateFilter(e.target.value)}
            label="Data de Criação"
          >
            <MenuItem value="">Todos</MenuItem>
            <MenuItem value="today">Hoje</MenuItem>
            <MenuItem value="yesterday">Ontem</MenuItem>
            <MenuItem value="week">Últimos 7 dias</MenuItem>
            <MenuItem value="month">Últimos 30 dias</MenuItem>
          </Select>
        </FormControl>

        <FormControl variant="outlined" size="small" className={classes.formControl}>
          <InputLabel>Conexões</InputLabel>
          <Select
            value={connectionFilter}
            onChange={e => setConnectionFilter(e.target.value)}
            label="Conexões"
          >
            <MenuItem value="">Todas as conexões</MenuItem>
            {whatsApps && whatsApps.map(w => (
              <MenuItem key={w.id} value={w.id}>{w.name}</MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl variant="outlined" size="small" className={classes.formControl}>
          <InputLabel>Filas</InputLabel>
          <Select
            value={queueFilter}
            onChange={e => setQueueFilter(e.target.value)}
            label="Filas"
          >
            <MenuItem value="">Todas as filas</MenuItem>
            {queuesList.map(q => (
              <MenuItem key={q.id} value={q.id}>{q.name}</MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl variant="outlined" size="small" className={classes.formControl}>
          <InputLabel>Etiquetas</InputLabel>
          <Select
            value={tagFilter}
            onChange={e => setTagFilter(e.target.value)}
            label="Etiquetas"
          >
            <MenuItem value="">Todas as etiquetas</MenuItem>
            {tagsList.map(t => (
              <MenuItem key={t.id} value={t.id}>
                <span style={{
                  display: "inline-block",
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  backgroundColor: t.color || "#999",
                  marginRight: 8,
                }} />
                {t.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <Button
          variant="contained"
          color="primary"
          className={classes.applyBtn}
          startIcon={<FilterListIcon />}
          onClick={handleApplyFilters}
        >
          Aplicar filtros
        </Button>
      </Box>

      <Paper
        className={classes.mainPaper}
        variant="outlined"
        onScroll={handleScroll}
      >
        <Table size="small">
          <TableHead className={classes.tableHead}>
            <TableRow>
              <TableCell padding="checkbox" className={classes.tableCellHead} />
              <TableCell className={classes.tableCellHead}>{i18n.t("contacts.table.name")}</TableCell>
              <TableCell className={classes.tableCellHead} align="center">
                {i18n.t("contacts.table.whatsapp")}
              </TableCell>
              <TableCell className={classes.tableCellHead} align="center">
                CPF
              </TableCell>
              <TableCell className={classes.tableCellHead} align="center">
                Banco
              </TableCell>
              <TableCell className={classes.tableCellHead} align="center">
                Data de Nascimento
              </TableCell>
              <TableCell className={classes.tableCellHead} align="center">
                Prazo
              </TableCell>
              <TableCell className={classes.tableCellHead} align="center">
                Parcela
              </TableCell>
              <TableCell className={classes.tableCellHead} align="center">
                Valor Liberado
              </TableCell>
              <TableCell className={classes.tableCellHead} align="right">
                {i18n.t("contacts.table.actions")}
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <>
              {contacts.map((contact) => (
                <TableRow key={contact.id} className={classes.tableRow}>
                  <TableCell style={{ paddingRight: 0 }} className={classes.tableCell}>
                    {<Avatar src={contact.profilePicUrl} />}
                  </TableCell>
                  <TableCell className={classes.tableCell}>
                    <Typography style={{ fontWeight: 600 }}>{contact.name}</Typography>
                  </TableCell>
                  <TableCell align="center" className={classes.tableCell}>
                    <Typography variant="body2" color="textSecondary">{contact.number}</Typography>
                  </TableCell>
                  <TableCell align="center" className={classes.tableCell}>
                    <Typography variant="body2" color="textSecondary">{getContactInfo(contact, "CPF")}</Typography>
                  </TableCell>
                  <TableCell align="center" className={classes.tableCell}>
                    <Typography variant="body2" color="textSecondary">{getContactInfo(contact, "Banco")}</Typography>
                  </TableCell>
                  <TableCell align="center" className={classes.tableCell}>
                    <Typography variant="body2" color="textSecondary">{getContactInfo(contact, "Data de Nascimento")}</Typography>
                  </TableCell>
                  <TableCell align="center" className={classes.tableCell}>
                    <Typography variant="body2" color="textSecondary">{getContactInfo(contact, "Prazo")}</Typography>
                  </TableCell>
                  <TableCell align="center" className={classes.tableCell}>
                    <Typography variant="body2" color="textSecondary">{getContactInfo(contact, "Parcela")}</Typography>
                  </TableCell>
                  <TableCell align="center" className={classes.tableCell}>
                    <Typography variant="body2" color="textSecondary">{getContactInfo(contact, "Valor Liberado")}</Typography>
                  </TableCell>
                  <TableCell align="right" className={classes.tableCell}>
                    <IconButton
                      size="small"
                      className={classes.actionButton}
                      onClick={() => handleSaveTicket(contact.id)}
                    >
                      <WhatsAppIcon />
                    </IconButton>
                    <IconButton
                      size="small"
                      className={classes.actionButton}
                      onClick={() => hadleEditContact(contact.id)}
                    >
                      <EditIcon />
                    </IconButton>
                    <Can
                      role={user.profile}
                      perform="contacts-page:deleteContact"
                      yes={() => (
                        <IconButton
                          size="small"
                          className={classes.actionButton}
                          onClick={(e) => {
                            setConfirmOpen(true);
                            setDeletingContact(contact);
                          }}
                        >
                          <DeleteOutlineIcon />
                        </IconButton>
                      )}
                    />
                  </TableCell>
                </TableRow>
              ))}
              {loading && <TableRowSkeleton avatar columns={3} />}
            </>
          </TableBody>
        </Table>
      </Paper>
    </MainContainer>
  );
};

export default Contacts;
