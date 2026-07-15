import React, { useContext, useEffect, useRef, useState } from "react";
import { makeStyles } from "@material-ui/core/styles";
import Paper from "@material-ui/core/Paper";
import SearchIcon from "@material-ui/icons/Search";
import InputBase from "@material-ui/core/InputBase";
import Tabs from "@material-ui/core/Tabs";
import Tab from "@material-ui/core/Tab";
import Badge from "@material-ui/core/Badge";
import IconButton from "@material-ui/core/IconButton";
import Tooltip from "@material-ui/core/Tooltip";
import Select from "@material-ui/core/Select";
import MenuItem from "@material-ui/core/MenuItem";
import FormControl from "@material-ui/core/FormControl";
import InputLabel from "@material-ui/core/InputLabel";
import Collapse from "@material-ui/core/Collapse";
import WhatsAppIcon from "@material-ui/icons/WhatsApp";
import AddIcon from "@material-ui/icons/Add";
import FilterListIcon from "@material-ui/icons/FilterList";
import StarIcon from "@material-ui/icons/Star";
import SwapVertIcon from "@material-ui/icons/SwapVert";
import Button from "@material-ui/core/Button";
import NewTicketModal from "../NewTicketModal";
import TicketsList from "../TicketsList";
import TabPanel from "../TabPanel";
import { i18n } from "../../translate/i18n";
import { AuthContext } from "../../context/Auth/AuthContext";
import TicketsQueueSelect from "../TicketsQueueSelect";
import api from "../../services/api";
import toastError from "../../errors/toastError";

const useStyles = makeStyles((theme) => ({
  ticketsWrapper: {
    position: "relative",
    display: "flex",
    height: "100%",
    flexDirection: "column",
    overflow: "hidden",
    borderTopRightRadius: 0,
    borderBottomRightRadius: 0,
    backgroundColor: theme.palette.background.default,
    color: theme.palette.text.primary,
  },

  /* Top toolbar: search + icons */
  topToolbar: {
    display: "flex",
    alignItems: "center",
    padding: "12px 16px",
    gap: 6,
    backgroundColor: theme.palette.background.paper,
    borderBottom: `1px solid ${theme.palette.divider}`,
    flexShrink: 0,
  },
  searchBox: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    backgroundColor: theme.palette.background.default,
    borderRadius: 24,
    padding: "6px 14px",
    border: `1px solid ${theme.palette.divider}`,
  },
  searchInput: {
    flex: 1,
    border: "none",
    backgroundColor: "transparent",
    color: theme.palette.text.primary,
    fontSize: 14,
  },
  toolbarIcon: {
    padding: 8,
    color: theme.palette.text.secondary,
  },

  /* Tabs top (Abertos / Finalizados) */
  mainTabs: {
    backgroundColor: theme.palette.background.paper,
    borderBottom: `2px solid ${theme.palette.divider}`,
    minHeight: 54,
    padding: "0 12px",
    marginBottom: 6,
    flexShrink: 0,
  },
  mainTab: {
    minHeight: 54,
    textTransform: "none",
    fontWeight: 600,
    fontSize: 15,
    padding: "14px 18px",
  },
  mainTabBadge: {
    backgroundColor: theme.palette.primary.main,
    color: "#fff",
    borderRadius: 12,
    padding: "2px 10px",
    fontSize: 12,
    fontWeight: 700,
    marginLeft: 8,
  },
  mainTabBadgeSecondary: {
    backgroundColor: theme.palette.type === "dark" ? theme.palette.grey[800] : theme.palette.grey[300],
    color: theme.palette.type === "dark" ? theme.palette.grey[300] : theme.palette.text.secondary,
    borderRadius: 12,
    padding: "2px 10px",
    fontSize: 12,
    fontWeight: 700,
    marginLeft: 8,
  },

  subTabBadge: {
    backgroundColor: theme.palette.primary.main,
    color: "#fff",
    borderRadius: 10,
    padding: "2px 6px",
    fontSize: 10,
    fontWeight: 700,
    marginLeft: 6,
  },
  subTabBadgeSecondary: {
    backgroundColor: theme.palette.secondary.main,
    color: "#fff",
    borderRadius: 10,
    padding: "2px 6px",
    fontSize: 10,
    fontWeight: 700,
    marginLeft: 6,
  },

  /* Sub-tabs (Meus / Todos / Em espera) */
  subTabs: {
    backgroundColor: theme.palette.background.paper,
    borderBottom: `1px solid ${theme.palette.divider}`,
    minHeight: 48,
    padding: "0 8px",
    marginBottom: 10, /* Isso vai separar a aba do primeiro ticket */
    flexShrink: 0,
  },
  subTab: {
    minHeight: 48,
    textTransform: "none",
    fontWeight: 500,
    fontSize: 14,
    minWidth: 90,
    padding: "12px 14px",
  },

  /* Filters panel */
  filtersPanel: {
    padding: "14px 16px",
    backgroundColor: theme.palette.background.paper,
    borderBottom: `1px solid ${theme.palette.divider}`,
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },
  collapseWrapper: {
    flexShrink: 0,
  },
  filterControl: {
    "& .MuiInputBase-root": {
      borderRadius: 10,
      fontSize: 14,
      backgroundColor: theme.palette.background.default,
    },
    "& .MuiInputLabel-root": {
      fontSize: 13,
    },
  },

  badge: {
    right: "-10px",
  },
  show: {
    display: "block",
  },
  hide: {
    display: "none !important",
  },
}));

const TicketsManager = () => {
  const classes = useStyles();

  const [searchParam, setSearchParam] = useState("");
  const [mainTab, setMainTab] = useState("open"); // open | closed
  const [subTab, setSubTab] = useState("mine");   // mine | all | pending
  const [newTicketModalOpen, setNewTicketModalOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const searchInputRef = useRef();
  const { user } = useContext(AuthContext);

  const [openCount, setOpenCount] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);
  const [allCount, setAllCount] = useState(0);
  const [closedCount, setClosedCount] = useState(0);

  const userQueueIds = user.queues.map((q) => q.id);
  const [selectedQueueIds, setSelectedQueueIds] = useState(userQueueIds || []);

  const isAdmin = user.profile?.toUpperCase() === "ADMIN";

  // Filters state
  const [tags, setTags] = useState([]);
  const [queues, setQueues] = useState([]);
  const [whatsapps, setWhatsapps] = useState([]);
  const [users, setUsers] = useState([]);

  const [filterTag, setFilterTag] = useState("");
  const [filterQueue, setFilterQueue] = useState("");
  const [filterWhatsapp, setFilterWhatsapp] = useState("");
  const [filterUser, setFilterUser] = useState("");
  const [filterDate, setFilterDate] = useState("");
  const [filterFavorite, setFilterFavorite] = useState(false);

  // Load filter options
  useEffect(() => {
    const loadFilters = async () => {
      try {
        const [tagsRes, queuesRes, whatsRes, usersRes] = await Promise.all([
          api.get("/tags").catch(() => ({ data: [] })),
          api.get("/queue").catch(() => ({ data: [] })),
          api.get("/whatsapp").catch(() => ({ data: [] })),
          api.get("/users").catch(() => ({ data: { users: [] } })),
        ]);
        setTags(Array.isArray(tagsRes.data) ? tagsRes.data : []);
        setQueues(Array.isArray(queuesRes.data) ? queuesRes.data : []);
        setWhatsapps(Array.isArray(whatsRes.data) ? whatsRes.data : []);
        setUsers(Array.isArray(usersRes.data?.users) ? usersRes.data.users : (Array.isArray(usersRes.data) ? usersRes.data : []));
      } catch (err) {
        // silent
      }
    };
    loadFilters();
  }, []);

  let searchTimeout;

  const handleSearch = (e) => {
    const searchedTerm = e.target.value.toLowerCase();
    clearTimeout(searchTimeout);

    if (searchedTerm === "") {
      setSearchParam("");
      return;
    }

    searchTimeout = setTimeout(() => {
      setSearchParam(searchedTerm);
    }, 500);
  };

  const getTicketsListProps = (forStatus) => {
    const base = {
      selectedQueueIds,
      filterTag,
      filterQueue,
      filterWhatsapp,
      filterUser,
      filterDate,
      filterFavorite: filterFavorite.toString(),
    };

    if (forStatus === "open") {
      return {
        ...base,
        status: "open",
        showAll: subTab === "all" && isAdmin,
      };
    }
    if (forStatus === "pending") {
      return {
        ...base,
        status: "pending",
        showAll: isAdmin,
      };
    }
    if (forStatus === "closed") {
      return {
        ...base,
        status: "closed",
        showAll: true,
      };
    }
    return base;
  };

  const applySubTabStyle = (target) => {
    if (subTab !== target) {
      return { width: 0, height: 0 };
    }
  };

  return (
    <Paper elevation={0} variant="outlined" className={classes.ticketsWrapper}>
      <NewTicketModal
        modalOpen={newTicketModalOpen}
        onClose={() => setNewTicketModalOpen(false)}
      />

      {/* Top toolbar: Search + action icons */}
      <div className={classes.topToolbar}>
        <div className={classes.searchBox}>
          <SearchIcon style={{ color: "#999", fontSize: 20, marginRight: 4 }} />
          <InputBase
            className={classes.searchInput}
            placeholder={i18n.t("tickets.search.placeholder")}
            type="search"
            onChange={handleSearch}
            inputRef={searchInputRef}
          />
        </div>
        <Tooltip title="Novo ticket">
          <IconButton className={classes.toolbarIcon} onClick={() => setNewTicketModalOpen(true)}>
            <AddIcon fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip title="Filtros avançados">
          <IconButton
            className={classes.toolbarIcon}
            onClick={() => setShowFilters((prev) => !prev)}
            style={showFilters ? { color: "#5b5fc7" } : {}}
          >
            <FilterListIcon fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip title="Favoritos">
          <IconButton 
            className={classes.toolbarIcon}
            onClick={() => setFilterFavorite((prev) => !prev)}
            style={filterFavorite ? { color: "#ffc107" } : {}}
          >
            <StarIcon fontSize="small" />
          </IconButton>
        </Tooltip>
        <TicketsQueueSelect
          style={{ marginLeft: 2 }}
          selectedQueueIds={selectedQueueIds}
          userQueues={isAdmin ? queues : user?.queues}
          onChange={(values) => setSelectedQueueIds(values)}
        />
      </div>

      {/* Advanced Filters Collapse */}
      <Collapse in={showFilters} className={classes.collapseWrapper}>
        <div className={classes.filtersPanel}>
          <FormControl variant="outlined" size="small" fullWidth className={classes.filterControl}>
            <InputLabel>Etiquetas</InputLabel>
            <Select
              label="Etiquetas"
              value={filterTag}
              onChange={(e) => setFilterTag(e.target.value)}
            >
              <MenuItem value=""><em>Todas</em></MenuItem>
              {tags.map((t) => (
                <MenuItem key={t.id} value={t.id}>{t.name}</MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl variant="outlined" size="small" fullWidth className={classes.filterControl}>
            <InputLabel>Conexões</InputLabel>
            <Select
              label="Conexões"
              value={filterWhatsapp}
              onChange={(e) => setFilterWhatsapp(e.target.value)}
            >
              <MenuItem value=""><em>Todas</em></MenuItem>
              {whatsapps.map((w) => (
                <MenuItem key={w.id} value={w.id}>{w.name}</MenuItem>
              ))}
            </Select>
          </FormControl>

          {isAdmin && (
            <FormControl variant="outlined" size="small" fullWidth className={classes.filterControl}>
              <InputLabel>Atendentes</InputLabel>
              <Select
                label="Atendentes"
                value={filterUser}
                onChange={(e) => setFilterUser(e.target.value)}
              >
                <MenuItem value=""><em>Todos</em></MenuItem>
                {users.map((u) => (
                  <MenuItem key={u.id} value={u.id}>{u.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
          )}

          <FormControl variant="outlined" size="small" fullWidth className={classes.filterControl}>
            <InputBase
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              style={{
                padding: "8px 12px",
                borderRadius: 8,
                fontSize: 13,
              }}
              placeholder="Selecione a data"
            />
          </FormControl>

          <div style={{ display: "flex", gap: 12, marginTop: 4 }}>
            <Button
              size="small"
              variant="outlined"
              color="primary"
              fullWidth
              onClick={() => {
                setFilterTag("");
                setFilterQueue("");
                setFilterWhatsapp("");
                setFilterUser("");
                setFilterDate("");
              }}
              style={{ borderRadius: 8 }}
            >
              Limpar
            </Button>
            <Button
              size="small"
              variant="contained"
              color="primary"
              fullWidth
              onClick={() => {
                setShowFilters(false);
              }}
              style={{ borderRadius: 8, boxShadow: "none" }}
            >
              Aplicar
            </Button>
          </div>
        </div>
      </Collapse>

      {/* Main tabs: Abertos / Finalizados */}
      <Tabs
        value={mainTab}
        onChange={(e, v) => setMainTab(v)}
        className={classes.mainTabs}
        indicatorColor="primary"
        textColor="primary"
        variant="fullWidth"
      >
        <Tab
          value="open"
          className={classes.mainTab}
          label={
            <span>
              Abertos
              <span className={classes.mainTabBadge}>{openCount + pendingCount}</span>
            </span>
          }
        />
        <Tab
          value="closed"
          className={classes.mainTab}
          label={
            <span>
              Finalizados
              <span className={classes.mainTabBadgeSecondary}>{closedCount}</span>
            </span>
          }
        />
      </Tabs>

      {/* If searching, show search results */}
      {searchParam ? (
        <div className={classes.ticketsWrapper} style={{ flex: 1 }}>
          <TicketsList
            searchParam={searchParam}
            showAll={true}
            selectedQueueIds={selectedQueueIds}
            filterTag={filterTag}
            filterQueue={filterQueue}
            filterWhatsapp={filterWhatsapp}
            filterUser={filterUser}
            filterDate={filterDate}
          />
        </div>
      ) : (
        <>
          {/* Content for "Abertos" */}
          <TabPanel value={mainTab} name="open" className={classes.ticketsWrapper} style={{ flex: 1 }}>
            {/* Sub-tabs: Meus / Todos (admin) / Em espera */}
            <Tabs
              value={subTab}
              onChange={(e, v) => setSubTab(v)}
              className={classes.subTabs}
              indicatorColor="primary"
              textColor="primary"
              variant="fullWidth"
            >
              <Tab
                value="mine"
                className={classes.subTab}
                label={
                  <span>
                    Meus
                    <span className={classes.subTabBadge}>{openCount}</span>
                  </span>
                }
              />
              {isAdmin && (
                <Tab
                  value="all"
                  className={classes.subTab}
                  label={
                    <span>
                      Todos
                      <span className={classes.subTabBadge}>{allCount}</span>
                    </span>
                  }
                />
              )}
              <Tab
                value="pending"
                className={classes.subTab}
                label={
                  <span>
                    Em espera
                    <span className={classes.subTabBadgeSecondary}>{pendingCount}</span>
                  </span>
                }
              />
            </Tabs>

            <Paper className={classes.ticketsWrapper}>
              {/* "Meus" - tickets assigned to me */}
              <TicketsList
                status="open"
                showAll={false}
                selectedQueueIds={selectedQueueIds}
                updateCount={(val) => setOpenCount(val)}
                style={applySubTabStyle("mine")}
                filterTag={filterTag}
                filterQueue={filterQueue}
                filterWhatsapp={filterWhatsapp}
                filterUser={filterUser}
                filterDate={filterDate}
                filterFavorite={filterFavorite.toString()}
              />

              {/* "Todos" - all tickets (admin only) */}
              {isAdmin && (
                <TicketsList
                  status="open"
                  showAll={true}
                  selectedQueueIds={selectedQueueIds}
                  updateCount={(val) => setAllCount(val)}
                  style={applySubTabStyle("all")}
                  filterTag={filterTag}
                  filterQueue={filterQueue}
                  filterWhatsapp={filterWhatsapp}
                  filterUser={filterUser}
                  filterDate={filterDate}
                  filterFavorite={filterFavorite.toString()}
                />
              )}

              {/* "Em espera" - pending tickets */}
              <TicketsList
                status="pending"
                selectedQueueIds={selectedQueueIds}
                updateCount={(val) => setPendingCount(val)}
                style={applySubTabStyle("pending")}
                showAll={isAdmin}
                filterTag={filterTag}
                filterQueue={filterQueue}
                filterWhatsapp={filterWhatsapp}
                filterUser={filterUser}
                filterDate={filterDate}
                filterFavorite={filterFavorite.toString()}
              />
            </Paper>
          </TabPanel>

          {/* Content for "Finalizados" */}
          <div
            className={classes.ticketsWrapper}
            style={{ flex: 1, display: mainTab === "closed" ? "flex" : "none", flexDirection: "column" }}
          >
            <TicketsList
              status="closed"
              showAll={true}
              selectedQueueIds={selectedQueueIds}
              updateCount={(val) => setClosedCount(val)}
              filterTag={filterTag}
              filterQueue={filterQueue}
              filterWhatsapp={filterWhatsapp}
              filterUser={filterUser}
              filterDate={filterDate}
              filterFavorite={filterFavorite.toString()}
            />
          </div>
        </>
      )}
    </Paper>
  );
};

export default TicketsManager;
