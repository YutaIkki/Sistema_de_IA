import React, { useState, useContext, useEffect } from "react";
import clsx from "clsx";
import {
  makeStyles,
  Drawer,
  Typography,
  IconButton,
  Avatar,
  Menu,
  MenuItem,
  Chip,
  Tooltip,
} from "@material-ui/core";
import ChevronLeftIcon from "@material-ui/icons/ChevronLeft";
import MenuIcon from "@material-ui/icons/Menu";
import Brightness4Icon from "@material-ui/icons/Brightness4";
import Brightness7Icon from "@material-ui/icons/Brightness7";


import MainListItems from "./MainListItems";
import NotificationsPopOver from "../components/NotificationsPopOver";
import UserModal from "../components/UserModal";
import { AuthContext } from "../context/Auth/AuthContext";
import BackdropLoading from "../components/BackdropLoading";
import { i18n } from "../translate/i18n";
import { useThemeContext } from "../context/DarkMode";

const drawerWidth = 260;

const useStyles = makeStyles((theme) => ({
  root: {
    display: "flex",
    height: "100vh",
    backgroundColor: theme.palette.background.default,
  },
  drawerPaper: {
    position: "relative",
    whiteSpace: "nowrap",
    width: drawerWidth,
    transition: theme.transitions.create("width", {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.enteringScreen,
    }),
    backgroundColor: theme.palette.background.paper,
    borderRight: `1px solid ${theme.palette.divider}`,
    boxShadow: "none",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
  },
  drawerPaperClose: {
    overflowX: "hidden",
    transition: theme.transitions.create("width", {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.leavingScreen,
    }),
    width: 72,
  },

  // Top of sidebar: logo area
  logoArea: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 12px 0 20px",
    borderBottom: `1px solid ${theme.palette.divider}`,
    height: 64,
    minHeight: 64,
  },
  toggleBtn: {
    padding: 6,
    color: theme.palette.text.secondary,
    "&:hover": {
      backgroundColor: theme.palette.action.hover,
    },
  },
  logoContainer: {
    display: "flex",
    alignItems: "center",
    overflow: "hidden",
  },
  logoImage: {
    height: 36,
    width: "auto",
    objectFit: "contain",
  },
  logoText: {
    fontWeight: 800,
    marginLeft: 10,
    lineHeight: 0.95,
    display: "flex",
    flexDirection: "column",
  },
  logoTextConsig: {
    color: theme.palette.text.primary,
    fontSize: "1.15rem",
    letterSpacing: 1,
  },
  logoTextTech: {
    color: "#1E9855",
    fontSize: "0.9rem",
    letterSpacing: 1,
  },

  // Sidebar content area (scrollable menu)
  sidebarContent: {
    flex: 1,
    overflowY: "auto",
    overflowX: "hidden",
    "&::-webkit-scrollbar": {
      width: 4,
    },
    "&::-webkit-scrollbar-thumb": {
      backgroundColor: theme.palette.action.disabled,
      borderRadius: 4,
    },
  },

  // Top bar
  topBar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-end",
    padding: "0 24px",
    backgroundColor: theme.palette.type === "dark"
      ? "rgba(30,30,30,0.85)"
      : "rgba(255,255,255,0.85)",
    backdropFilter: "blur(12px)",
    borderBottom: `1px solid ${theme.palette.divider}`,
    height: 64,
    minHeight: 64,
    position: "sticky",
    top: 0,
    zIndex: 10,
  },
  topBarLeft: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  greeting: {
    fontSize: "0.95rem",
    fontWeight: 600,
    color: "#101828",
  },
  dateChip: {
    backgroundColor: "#f0fdf4",
    color: "#1E9855",
    fontWeight: 600,
    fontSize: "0.75rem",
    height: 28,
    border: "1px solid #d1fae5",
  },
  pageTitle: {
    fontSize: "1.5rem",
    fontWeight: 700,
    color: "#101828",
  },
  topBarRight: {
    display: "flex",
    alignItems: "center",
    gap: 4,
  },
  darkModeBtn: {
    padding: 8,
    color: theme.palette.text.secondary,
    transition: "all 0.2s ease",
    "&:hover": {
      backgroundColor: theme.palette.action.hover,
      color: "#1E9855",
    },
  },
  searchBox: {
    display: "flex",
    alignItems: "center",
    backgroundColor: "#f9fafb",
    border: "1px solid #e4e7ec",
    borderRadius: 8,
    padding: "6px 12px",
    gap: 8,
    cursor: "pointer",
    "&:hover": {
      borderColor: "#d0d5dd",
    },
  },
  searchText: {
    color: "#98a2b3",
    fontSize: "0.85rem",
  },
  iconBtn: {
    padding: 8,
    color: theme.palette.text.secondary,
    "&:hover": {
      backgroundColor: theme.palette.action.hover,
    },
  },
  userAvatar: {
    width: 38,
    height: 38,
    backgroundColor: "#1E9855",
    cursor: "pointer",
    fontSize: "0.85rem",
    fontWeight: 700,
    transition: "box-shadow 0.2s ease",
    "&:hover": {
      boxShadow: "0 0 0 3px rgba(30,152,85,0.25)",
    },
  },

  // Main content area
  content: {
    flex: 1,
    overflow: "auto",
    display: "flex",
    flexDirection: "column",
  },
  contentBody: {
    flex: 1,
    overflow: "auto",
    padding: 0,
  },

  // Menu button
  menuBtn: {
    padding: 8,
    color: theme.palette.text.secondary,
    "&:hover": {
      backgroundColor: theme.palette.action.hover,
    },
  },
}));

const LoggedInLayout = ({ children }) => {
  const classes = useStyles();
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const { handleLogout, loading } = useContext(AuthContext);
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [drawerVariant, setDrawerVariant] = useState("permanent");
  const { user } = useContext(AuthContext);
  const { darkMode, toggleTheme } = useThemeContext();

  const handleMenu = (event) => {
    setAnchorEl(event.currentTarget);
    setMenuOpen(true);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
    setMenuOpen(false);
  };

  const handleOpenUserModal = () => {
    setUserModalOpen(true);
    handleCloseMenu();
  };

  const handleClickLogout = () => {
    handleCloseMenu();
    handleLogout();
  };

  useEffect(() => {
    if (document.body.offsetWidth > 600) {
      setDrawerOpen(true);
    } else {
      setDrawerOpen(false);
    }
  }, []);

  useEffect(() => {
    if (document.body.offsetWidth < 600) {
      setDrawerVariant("temporary");
    } else {
      setDrawerVariant("permanent");
    }
  }, [drawerOpen]);

  const drawerClose = () => {
    if (document.body.offsetWidth < 600) {
      setDrawerOpen(false);
    }
  };

  if (loading) {
    return <BackdropLoading />;
  }

  return (
    <div className={classes.root}>
      {/* SIDEBAR */}
      <Drawer
        variant={drawerVariant}
        classes={{
          paper: clsx(
            classes.drawerPaper,
            !drawerOpen && classes.drawerPaperClose
          ),
        }}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      >
        {/* Logo */}
        <div className={classes.logoArea}>
          <div className={classes.logoContainer}>
            <img src="/logo.png" alt="Consig Tech" className={classes.logoImage} />
            {drawerOpen && (
              <Typography variant="h6" className={classes.logoText} translate="no">
                <span className={classes.logoTextConsig}>CONSIG</span>
                <span className={classes.logoTextTech}>TECH</span>
              </Typography>
            )}
          </div>
          {drawerOpen && (
            <IconButton className={classes.toggleBtn} onClick={() => setDrawerOpen(false)}>
              <ChevronLeftIcon />
            </IconButton>
          )}
        </div>

        {/* Menu Items */}
        <div className={classes.sidebarContent}>
          <MainListItems drawerClose={drawerClose} drawerOpen={drawerOpen} />
        </div>
      </Drawer>

      {/* MAIN CONTENT */}
      <div className={classes.content}>
        {/* TOP BAR */}
        <div className={classes.topBar}>
          <div className={classes.topBarLeft}>
            {!drawerOpen && (
              <IconButton
                className={classes.menuBtn}
                onClick={() => setDrawerOpen(true)}
              >
                <MenuIcon />
              </IconButton>
            )}
          </div>

          <div className={classes.topBarRight}>
            <Tooltip title={darkMode ? "Modo Claro" : "Modo Escuro"} arrow>
              <IconButton className={classes.darkModeBtn} onClick={toggleTheme}>
                {darkMode ? <Brightness7Icon /> : <Brightness4Icon />}
              </IconButton>
            </Tooltip>
            {user.id && (
              <NotificationsPopOver />
            )}
            <Avatar
              className={classes.userAvatar}
              onClick={handleMenu}
            >
              {user.name ? user.name.charAt(0).toUpperCase() : "U"}
            </Avatar>
            <Menu
              id="menu-appbar"
              anchorEl={anchorEl}
              getContentAnchorEl={null}
              anchorOrigin={{
                vertical: "bottom",
                horizontal: "right",
              }}
              transformOrigin={{
                vertical: "top",
                horizontal: "right",
              }}
              open={menuOpen}
              onClose={handleCloseMenu}
            >
              <MenuItem onClick={handleOpenUserModal}>
                {i18n.t("mainDrawer.appBar.user.profile")}
              </MenuItem>
              <MenuItem onClick={handleClickLogout}>
                {i18n.t("mainDrawer.appBar.user.logout")}
              </MenuItem>
            </Menu>
          </div>
        </div>

        {/* PAGE CONTENT */}
        <div className={classes.contentBody}>
          {children ? children : null}
        </div>
      </div>

      <UserModal
        open={userModalOpen}
        onClose={() => setUserModalOpen(false)}
        userId={user?.id}
      />
    </div>
  );
};

export default LoggedInLayout;
