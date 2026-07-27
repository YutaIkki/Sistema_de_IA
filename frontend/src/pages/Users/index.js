import React, { useState, useEffect, useReducer } from "react";
import { toast } from "react-toastify";
import openSocket from "../../services/socket-io";

import { makeStyles } from "@material-ui/core/styles";
import Paper from "@material-ui/core/Paper";
import Button from "@material-ui/core/Button";
import Table from "@material-ui/core/Table";
import TableBody from "@material-ui/core/TableBody";
import TableCell from "@material-ui/core/TableCell";
import TableHead from "@material-ui/core/TableHead";
import TableRow from "@material-ui/core/TableRow";
import IconButton from "@material-ui/core/IconButton";
import SearchIcon from "@material-ui/icons/Search";
import TextField from "@material-ui/core/TextField";
import InputAdornment from "@material-ui/core/InputAdornment";
import Avatar from "@material-ui/core/Avatar";
import Chip from "@material-ui/core/Chip";
import Typography from "@material-ui/core/Typography";
import Select from "@material-ui/core/Select";
import MenuItem from "@material-ui/core/MenuItem";

import DeleteOutlineIcon from "@material-ui/icons/DeleteOutline";
import EditIcon from "@material-ui/icons/Edit";
import ExitToAppIcon from "@material-ui/icons/ExitToApp";

import MainContainer from "../../components/MainContainer";
import MainHeader from "../../components/MainHeader";
import MainHeaderButtonsWrapper from "../../components/MainHeaderButtonsWrapper";
import Title from "../../components/Title";

import api from "../../services/api";
import { i18n } from "../../translate/i18n";
import TableRowSkeleton from "../../components/TableRowSkeleton";
import UserModal from "../../components/UserModal";
import ConfirmationModal from "../../components/ConfirmationModal";
import toastError from "../../errors/toastError";

const reducer = (state, action) => {
  if (action.type === "LOAD_USERS") {
    const users = action.payload;
    const newUsers = [];

    users.forEach((user) => {
      const userIndex = state.findIndex((u) => u.id === user.id);
      if (userIndex !== -1) {
        state[userIndex] = user;
      } else {
        newUsers.push(user);
      }
    });

    return [...state, ...newUsers];
  }

  if (action.type === "UPDATE_USERS") {
    const user = action.payload;
    const userIndex = state.findIndex((u) => u.id === user.id);

    if (userIndex !== -1) {
      state[userIndex] = { ...state[userIndex], ...user };
      return [...state];
    } else {
      return state;
    }
  }

  if (action.type === "CREATE_USER") {
    const user = action.payload;
    const userIndex = state.findIndex((u) => u.id === user.id);
    
    if (userIndex !== -1) {
      state[userIndex] = { ...state[userIndex], ...user };
      return [...state];
    } else {
      return [user, ...state];
    }
  }

  if (action.type === "DELETE_USER") {
    const userId = action.payload;

    const userIndex = state.findIndex((u) => u.id === userId);
    if (userIndex !== -1) {
      state.splice(userIndex, 1);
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
  avatar: {
    width: 36,
    height: 36,
    backgroundColor: "#1E9855",
    color: "#fff",
    fontSize: "1rem",
    fontWeight: 600,
  },
  userInfo: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  userName: {
    fontWeight: 600,
    color: theme.palette.text.primary,
  },
  userEmail: {
    fontSize: "0.8rem",
    color: theme.palette.text.secondary,
  },
  chipUser: {
    backgroundColor: theme.palette.type === "dark" ? "rgba(59, 130, 246, 0.15)" : "#eff6ff",
    color: theme.palette.type === "dark" ? "#60a5fa" : "#2563eb",
    fontWeight: 600,
    borderRadius: "6px",
    height: "24px",
    fontSize: "0.75rem",
  },
  chipAdmin: {
    backgroundColor: theme.palette.type === "dark" ? "rgba(16, 185, 129, 0.15)" : "#ecfdf5",
    color: theme.palette.type === "dark" ? "#34d399" : "#059669",
    fontWeight: 600,
    borderRadius: "6px",
    height: "24px",
    fontSize: "0.75rem",
  },
  actionButton: {
    color: theme.palette.text.secondary,
    "&:hover": {
      backgroundColor: theme.palette.type === "dark" ? "rgba(255, 255, 255, 0.05)" : "#f3f4f6",
      color: theme.palette.text.primary,
    },
  },
}));

const Users = () => {
  const classes = useStyles();

  const [loading, setLoading] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [deletingUser, setDeletingUser] = useState(null);
  const [forcingLogoutUser, setForcingLogoutUser] = useState(null);
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [searchParam, setSearchParam] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [users, dispatch] = useReducer(reducer, []);

  useEffect(() => {
    dispatch({ type: "RESET" });
    setPageNumber(1);
  }, [searchParam, statusFilter]);

  useEffect(() => {
    setLoading(true);
    const delayDebounceFn = setTimeout(() => {
      const fetchUsers = async () => {
        try {
          const { data } = await api.get("/users/", {
            params: { searchParam, pageNumber, status: statusFilter, t: new Date().getTime() },
          });
          dispatch({ type: "LOAD_USERS", payload: data.users });
          setHasMore(data.hasMore);
          setLoading(false);
        } catch (err) {
          toastError(err);
        }
      };
      fetchUsers();
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [searchParam, pageNumber]);

  useEffect(() => {
    const socket = openSocket();

    socket.on("user", (data) => {
      if (data.action === "update") {
        dispatch({ type: "UPDATE_USERS", payload: data.user });
      }

      if (data.action === "create") {
        dispatch({ type: "CREATE_USER", payload: data.user });
      }

      if (data.action === "delete") {
        dispatch({ type: "DELETE_USER", payload: +data.userId });
      }
    });

    return () => {
      socket.off("user");
    };
  }, []);

  const handleOpenUserModal = () => {
    setSelectedUser(null);
    setUserModalOpen(true);
  };

  const handleCloseUserModal = () => {
    setSelectedUser(null);
    setUserModalOpen(false);
  };

  const handleSearch = (event) => {
    setSearchParam(event.target.value.toLowerCase());
  };

  const handleEditUser = (user) => {
    setSelectedUser(user);
    setUserModalOpen(true);
  };

  const handleDeleteUser = async (userId) => {
    try {
      await api.delete(`/users/${userId}`);
      toast.success(i18n.t("users.toasts.deleted"));
    } catch (err) {
      toastError(err);
    }
    setDeletingUser(null);
    setSearchParam("");
    setPageNumber(1);
  };

  const handleForceLogout = async (userId) => {
    try {
      await api.post(`/users/${userId}/logout`);
      toast.success("Usuário desconectado com sucesso.");
    } catch (err) {
      toastError(err);
    }
    setForcingLogoutUser(null);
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
    <MainContainer>
      <ConfirmationModal
        title={
          deletingUser
            ? `${i18n.t("users.confirmationModal.deleteTitle")} ${deletingUser.name}?`
            : forcingLogoutUser
            ? `Desconectar ${forcingLogoutUser.name}?`
            : ""
        }
        open={confirmModalOpen}
        onClose={() => {
          setConfirmModalOpen(false);
          setDeletingUser(null);
          setForcingLogoutUser(null);
        }}
        onConfirm={() => {
          if (deletingUser) handleDeleteUser(deletingUser.id);
          if (forcingLogoutUser) handleForceLogout(forcingLogoutUser.id);
        }}
      >
        {deletingUser
          ? i18n.t("users.confirmationModal.deleteMessage")
          : "Tem certeza que deseja forçar a saída deste usuário do sistema?"}
      </ConfirmationModal>
      <UserModal
        open={userModalOpen}
        onClose={handleCloseUserModal}
        aria-labelledby="form-dialog-title"
        userId={selectedUser && selectedUser.id}
      />
      <MainHeader>
        <Title>{i18n.t("users.title")}</Title>
        <MainHeaderButtonsWrapper>
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            disableUnderline
            className={classes.searchInput}
            style={{ marginRight: 8, height: 40 }}
          >
            <MenuItem value="all">Todos</MenuItem>
            <MenuItem value="online">Online</MenuItem>
            <MenuItem value="offline">Offline</MenuItem>
          </Select>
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
            variant="contained"
            color="primary"
            onClick={handleOpenUserModal}
          >
            {i18n.t("users.buttons.add")}
          </Button>
        </MainHeaderButtonsWrapper>
      </MainHeader>
      <Paper
        className={classes.mainPaper}
        variant="outlined"
        onScroll={handleScroll}
      >
        <Table size="small">
          <TableHead className={classes.tableHead}>
            <TableRow>
              <TableCell className={classes.tableCellHead}>{i18n.t("users.table.name")}</TableCell>
              <TableCell className={classes.tableCellHead} align="center">
                {i18n.t("users.table.profile")}
              </TableCell>
              <TableCell className={classes.tableCellHead} align="center">
                {i18n.t("users.table.whatsapp")}
              </TableCell>              
              <TableCell className={classes.tableCellHead} align="right">
                {i18n.t("users.table.actions")}
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <>
              {users.map((user) => (
                <TableRow key={user.id} className={classes.tableRow}>
                  <TableCell className={classes.tableCell}>
                    <div className={classes.userInfo}>
                      <Avatar className={classes.avatar}>
                        {user.name.charAt(0).toUpperCase()}
                      </Avatar>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div>
                          <Typography className={classes.userName}>{user.name}</Typography>
                          <Typography className={classes.userEmail}>{user.email}</Typography>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", marginLeft: 8 }}>
                          <div style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: user.online ? "#4caf50" : "#f44336", marginRight: 4 }} title={user.online ? "Online" : "Offline"} />
                          <Typography style={{ fontSize: "0.75rem", color: user.online ? "#4caf50" : "#f44336", fontWeight: 500 }}>
                            {user.online ? "Online" : "Offline"}
                          </Typography>
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell align="center" className={classes.tableCell}>
                    <Chip
                      label={user.profile}
                      className={user.profile === "admin" ? classes.chipAdmin : classes.chipUser}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="center" className={classes.tableCell}>{user.whatsapp?.name || "-"}</TableCell>
                  <TableCell align="right" className={classes.tableCell}>
                    {user.online && (
                      <IconButton
                        size="small"
                        className={classes.actionButton}
                        onClick={() => {
                          setConfirmModalOpen(true);
                          setForcingLogoutUser(user);
                        }}
                        title="Desconectar Usuário"
                      >
                        <ExitToAppIcon />
                      </IconButton>
                    )}

                    <IconButton
                      size="small"
                      className={classes.actionButton}
                      onClick={() => handleEditUser(user)}
                    >
                      <EditIcon />
                    </IconButton>

                    <IconButton
                      size="small"
                      className={classes.actionButton}
                      onClick={(e) => {
                        setConfirmModalOpen(true);
                        setDeletingUser(user);
                      }}
                    >
                      <DeleteOutlineIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
              {loading && <TableRowSkeleton columns={4} />}
            </>
          </TableBody>
        </Table>
      </Paper>
    </MainContainer>
  );
};

export default Users;
