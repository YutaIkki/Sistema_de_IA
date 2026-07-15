import React, { useState, useContext, useEffect } from "react";
import { Link as RouterLink, useLocation } from "react-router-dom";

import ListItem from "@material-ui/core/ListItem";
import ListItemIcon from "@material-ui/core/ListItemIcon";
import ListItemText from "@material-ui/core/ListItemText";
import Divider from "@material-ui/core/Divider";
import { Badge, Avatar, Typography, IconButton } from "@material-ui/core";
import { makeStyles } from "@material-ui/core/styles";
import DashboardOutlinedIcon from "@material-ui/icons/DashboardOutlined";
import WhatsAppIcon from "@material-ui/icons/WhatsApp";
import SyncAltIcon from "@material-ui/icons/SyncAlt";
import SettingsOutlinedIcon from "@material-ui/icons/SettingsOutlined";
import PeopleAltOutlinedIcon from "@material-ui/icons/PeopleAltOutlined";
import ContactPhoneOutlinedIcon from "@material-ui/icons/ContactPhoneOutlined";
import AccountTreeOutlinedIcon from "@material-ui/icons/AccountTreeOutlined";
import QuestionAnswerOutlinedIcon from "@material-ui/icons/QuestionAnswerOutlined";
import MemoryOutlinedIcon from "@material-ui/icons/MemoryOutlined";
import LocalOfferOutlinedIcon from "@material-ui/icons/LocalOfferOutlined";
import DeviceHubOutlinedIcon from "@material-ui/icons/DeviceHubOutlined";
import ExitToAppIcon from "@material-ui/icons/ExitToApp";

import { i18n } from "../translate/i18n";
import { WhatsAppsContext } from "../context/WhatsApp/WhatsAppsContext";
import { AuthContext } from "../context/Auth/AuthContext";
import { Can } from "../components/Can";

const useStyles = makeStyles((theme) => ({
  listItem: {
    borderRadius: 8,
    marginBottom: 2,
    padding: "10px 16px",
    color: theme.palette.text.primary,
    transition: "all 0.15s ease",
    "&:hover": {
      backgroundColor: theme.palette.action.hover,
    },
  },
  listItemActive: {
    borderRadius: 8,
    marginBottom: 2,
    padding: "10px 16px",
    backgroundColor: theme.palette.type === "dark"
      ? "rgba(30,152,85,0.15) !important"
      : "#f0fdf4 !important",
    color: "#1E9855 !important",
    borderLeft: "3px solid #1E9855",
    "& .MuiListItemIcon-root": {
      color: "#1E9855",
    },
    "& .MuiListItemText-primary": {
      fontWeight: 600,
      color: "#1E9855",
    },
  },
  listItemIcon: {
    minWidth: 36,
    color: theme.palette.text.secondary,
  },
  listItemText: {
    "& .MuiListItemText-primary": {
      fontSize: "0.9rem",
      fontWeight: 500,
    },
  },
  sectionTitle: {
    fontSize: "0.7rem",
    fontWeight: 700,
    color: theme.palette.text.secondary,
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    padding: "20px 16px 8px 16px",
  },
  divider: {
    margin: "8px 16px",
    backgroundColor: theme.palette.divider,
  },
  bottomSection: {
    borderTop: `1px solid ${theme.palette.divider}`,
    paddingTop: 8,
    marginTop: "auto",
  },
  userSection: {
    display: "flex",
    alignItems: "center",
    padding: "12px 16px",
    borderTop: `1px solid ${theme.palette.divider}`,
    marginTop: 8,
  },
  userAvatar: {
    width: 36,
    height: 36,
    backgroundColor: "#1E9855",
    fontSize: "0.85rem",
    fontWeight: 700,
  },
  userInfo: {
    marginLeft: 12,
    flex: 1,
    overflow: "hidden",
  },
  userName: {
    fontSize: "0.85rem",
    fontWeight: 600,
    color: theme.palette.text.primary,
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  userEmail: {
    fontSize: "0.75rem",
    color: theme.palette.text.secondary,
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
}));

function ListItemLink(props) {
  const { icon, primary, to, className } = props;

  const renderLink = React.useMemo(
    () =>
      React.forwardRef((itemProps, ref) => (
        <RouterLink to={to} ref={ref} {...itemProps} />
      )),
    [to]
  );

  return (
    <li style={{ listStyle: "none" }}>
      <ListItem button component={renderLink} className={className}>
        {icon ? <ListItemIcon>{icon}</ListItemIcon> : null}
        <ListItemText primary={primary} />
      </ListItem>
    </li>
  );
}

const MainListItems = (props) => {
  const { drawerClose, drawerOpen } = props;
  const { whatsApps } = useContext(WhatsAppsContext);
  const { user, handleLogout } = useContext(AuthContext);
  const [connectionWarning, setConnectionWarning] = useState(false);
  const location = useLocation();

  const classes = useStyles();

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (whatsApps.length > 0) {
        const offlineWhats = whatsApps.filter((whats) => {
          return (
            whats.status === "qrcode" ||
            whats.status === "PAIRING" ||
            whats.status === "DISCONNECTED" ||
            whats.status === "TIMEOUT" ||
            whats.status === "OPENING"
          );
        });
        if (offlineWhats.length > 0) {
          setConnectionWarning(true);
        } else {
          setConnectionWarning(false);
        }
      }
    }, 2000);
    return () => clearTimeout(delayDebounceFn);
  }, [whatsApps]);

  const isActive = (path) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  const getItemClass = (path) =>
    isActive(path) ? classes.listItemActive : classes.listItem;

  const getIconClass = () => classes.listItemIcon;

  return (
    <div onClick={drawerClose} style={{ display: "flex", flexDirection: "column", height: "100%", padding: "0 8px" }}>
      <div style={{ flex: 1 }}>
        <Typography className={classes.sectionTitle}>
          Menu
        </Typography>

        <ListItemLink
          to="/"
          primary="Dashboard"
          icon={<DashboardOutlinedIcon className={getIconClass()} />}
          className={getItemClass("/")}
        />
        <ListItemLink
          to="/tickets"
          primary={i18n.t("mainDrawer.listItems.tickets")}
          icon={<WhatsAppIcon className={getIconClass()} />}
          className={getItemClass("/tickets")}
        />
        <ListItemLink
          to="/contacts"
          primary={i18n.t("mainDrawer.listItems.contacts")}
          icon={<ContactPhoneOutlinedIcon className={getIconClass()} />}
          className={getItemClass("/contacts")}
        />
        <ListItemLink
          to="/quickAnswers"
          primary={i18n.t("mainDrawer.listItems.quickAnswers")}
          icon={<QuestionAnswerOutlinedIcon className={getIconClass()} />}
          className={getItemClass("/quickAnswers")}
        />
        <ListItemLink
          to="/tags"
          primary="Etiquetas"
          icon={<LocalOfferOutlinedIcon className={getIconClass()} />}
          className={getItemClass("/tags")}
        />

        <Can
          role={user.profile}
          perform="drawer-admin-items:view"
          yes={() => (
            <>
              <Typography className={classes.sectionTitle}>
                {i18n.t("mainDrawer.listItems.administration")}
              </Typography>

              <ListItemLink
                to="/connections"
                primary={i18n.t("mainDrawer.listItems.connections")}
                icon={
                  <Badge badgeContent={connectionWarning ? "!" : 0} color="error" overlap="rectangular">
                    <SyncAltIcon className={getIconClass()} />
                  </Badge>
                }
                className={getItemClass("/connections")}
              />
              <ListItemLink
                to="/queues"
                primary={i18n.t("mainDrawer.listItems.queues")}
                icon={<AccountTreeOutlinedIcon className={getIconClass()} />}
                className={getItemClass("/queues")}
              />
              <ListItemLink
                to="/users"
                primary={i18n.t("mainDrawer.listItems.users")}
                icon={<PeopleAltOutlinedIcon className={getIconClass()} />}
                className={getItemClass("/users")}
              />
              <ListItemLink
                to="/chatbots"
                primary="Fluxos Visuais"
                icon={<DeviceHubOutlinedIcon className={getIconClass()} />}
                className={getItemClass("/chatbots")}
              />
              <ListItemLink
                to="/ai-config"
                primary="Chatbot IA"
                icon={<MemoryOutlinedIcon className={getIconClass()} />}
                className={getItemClass("/ai-config")}
              />
              <ListItemLink
                to="/settings"
                primary={i18n.t("mainDrawer.listItems.settings")}
                icon={<SettingsOutlinedIcon className={getIconClass()} />}
                className={getItemClass("/settings")}
              />
            </>
          )}
        />
      </div>


    </div>
  );
};

export default MainListItems;
