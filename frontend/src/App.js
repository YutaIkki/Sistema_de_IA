import React, { useState, useEffect } from "react";
import Routes from "./routes";
import "react-toastify/dist/ReactToastify.css";

import { createTheme, ThemeProvider } from "@material-ui/core/styles";
import { CssBaseline } from "@material-ui/core";
import { ptBR } from "@material-ui/core/locale";

const App = () => {
  const [locale, setLocale] = useState();

  const theme = createTheme(
    {
      typography: {
        fontFamily: "'Inter', 'Roboto', 'Helvetica', 'Arial', sans-serif",
      },
      scrollbarStyles: {
        "&::-webkit-scrollbar": {
          width: "6px",
          height: "6px",
        },
        "&::-webkit-scrollbar-thumb": {
          backgroundColor: "#e4e7ec",
          borderRadius: "6px",
        },
        "&::-webkit-scrollbar-track": {
          backgroundColor: "transparent",
        },
      },
      palette: {
        primary: { main: "#1E9855" },
        background: {
          default: "#f9fafb",
          paper: "#ffffff",
        },
        text: {
          primary: "#101828",
          secondary: "#667085",
        },
      },
      shape: {
        borderRadius: 8,
      },
      overrides: {
        MuiButton: {
          root: {
            textTransform: "none",
            fontWeight: 600,
          },
          containedPrimary: {
            boxShadow: "none",
            "&:hover": {
              boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
            },
          },
        },
        MuiPaper: {
          elevation1: {
            boxShadow: "0 1px 3px rgba(16,24,40,0.1), 0 1px 2px rgba(16,24,40,0.06)",
          },
        },
        MuiTableHead: {
          root: {
            backgroundColor: "#f9fafb",
          },
        },
        MuiTableCell: {
          head: {
            fontWeight: 600,
            color: "#667085",
            fontSize: "0.8rem",
            textTransform: "uppercase",
            letterSpacing: "0.02em",
            borderBottom: "1px solid #e4e7ec",
          },
          body: {
            color: "#344054",
            borderBottom: "1px solid #f2f4f7",
          },
        },
      },
    },
    locale
  );

  useEffect(() => {
    const i18nlocale = localStorage.getItem("i18nextLng");
    const browserLocale =
      i18nlocale.substring(0, 2) + i18nlocale.substring(3, 5);

    if (browserLocale === "ptBR") {
      setLocale(ptBR);
    }
  }, []);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Routes />
    </ThemeProvider>
  );
};

export default App;
