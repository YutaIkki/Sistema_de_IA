import React, { useState, useContext, useEffect } from "react";
import { Link as RouterLink } from "react-router-dom";
import {
  Button,
  CssBaseline,
  TextField,
  Grid,
  Typography,
  InputAdornment,
  IconButton,
  Paper,
  Avatar,
  Link
} from '@material-ui/core';
import { LockOutlined, MailOutline, Visibility, VisibilityOff } from '@material-ui/icons';
import { makeStyles } from "@material-ui/core/styles";
import { i18n } from "../../translate/i18n";
import api from "../../services/api";
import { AuthContext } from "../../context/Auth/AuthContext";

const useStyles = makeStyles((theme) => ({
  root: {
    height: '100vh',
  },
  leftSide: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
  },
  paper: {
    margin: theme.spacing(8, 4),
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
    maxWidth: 400,
  },
  logoContainer: {
    display: "flex",
    alignItems: "center",
    marginBottom: theme.spacing(6),
  },
  logoImage: {
    height: 70, // Increased from 40 to account for image whitespace
    width: "auto",
    objectFit: "contain",
    marginRight: 12,
  },
  logoTextConsig: {
    color: "#031f42",
    fontSize: "1.8rem",
    fontWeight: 900,
    letterSpacing: 1.5,
  },
  logoTextTech: {
    color: "#1E9855",
    fontSize: "1.4rem",
    fontWeight: 900,
    letterSpacing: 1.5,
  },
  form: {
    width: '100%',
  },
  submit: {
    margin: theme.spacing(4, 0, 2),
    backgroundColor: '#1a1a1a',
    color: '#fff',
    padding: '12px 0',
    borderRadius: 8,
    textTransform: 'none',
    fontSize: '1rem',
    fontWeight: 'bold',
    '&:hover': {
      backgroundColor: '#333',
    }
  },
  input: {
    '& .MuiOutlinedInput-root': {
      borderRadius: 8,
      backgroundColor: '#fbfbfb',
    },
    '& input:-webkit-autofill': {
      WebkitBoxShadow: '0 0 0 1000px #fbfbfb inset !important',
      WebkitTextFillColor: '#333 !important',
    }
  },
  rightSide: {
    backgroundColor: '#0a0a0a',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'flex-start',
    padding: theme.spacing(10),
    color: '#fff',
    position: 'relative',
    overflow: 'hidden'
  },
  blurredRocket: {
    position: 'absolute',
    top: '5%',
    right: '-15%',
    width: '100%',
    height: '100%',
    backgroundImage: 'url("/logo.png")', // The rocket logo from user
    backgroundSize: 'contain',
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'center',
    filter: 'blur(25px)',
    opacity: 0.15,
    pointerEvents: 'none',
    transform: 'rotate(-30deg)',
    zIndex: 0
  },
  rightSideTitle: {
    fontWeight: 800,
    marginBottom: theme.spacing(2),
    fontSize: '3rem',
    zIndex: 1
  },
  rightSideText: {
    color: '#aaa',
    maxWidth: 500,
    marginBottom: theme.spacing(4),
    lineHeight: 1.6,
    zIndex: 1
  },
  rightSideSubtitle: {
    color: '#ccc',
    fontWeight: 600,
    marginBottom: theme.spacing(6),
    zIndex: 1
  },
  card: {
    backgroundColor: '#1f1f1f',
    padding: theme.spacing(5),
    borderRadius: 24,
    maxWidth: 500,
    border: '1px solid #333',
    borderTopRightRadius: 60,
    position: 'relative',
    zIndex: 1
  },
  avatarGroup: {
    display: 'flex',
    alignItems: 'center',
    marginTop: theme.spacing(3),
    justifyContent: 'flex-end'
  },
  avatarItem: {
    width: theme.spacing(5),
    height: theme.spacing(5),
    border: '2px solid #1f1f1f',
    marginLeft: -theme.spacing(1.5),
  },
  avatarPlus: {
    width: theme.spacing(5),
    height: theme.spacing(5),
    border: '2px solid #1f1f1f',
    marginLeft: -theme.spacing(1.5),
    backgroundColor: '#1E9855',
    color: '#fff',
    fontSize: '0.8rem',
    fontWeight: 'bold'
  }
}));

const Login = () => {
  const classes = useStyles();

  const [user, setUser] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [allowSignup, setAllowSignup] = useState(false);

  useEffect(() => {
    const fetchSetting = async () => {
      try {
        const { data } = await api.get("/public-settings/userCreation");
        setAllowSignup(data.value === "enabled");
      } catch (err) {
        console.error("Error fetching userCreation setting", err);
      }
    };
    fetchSetting();
  }, []);

  const { handleLogin } = useContext(AuthContext);

  const handleChangeInput = (e) => {
    setUser({ ...user, [e.target.name]: e.target.value });
  };

  const handlSubmit = (e) => {
    e.preventDefault();
    handleLogin(user);
  };

  return (
    <Grid container className={classes.root}>
      <CssBaseline />
      
      {/* LEFT SIDE - LOGIN FORM */}
      <Grid item xs={12} sm={8} md={5} component={Paper} elevation={0} square className={classes.leftSide}>
        <div className={classes.paper}>
          <div className={classes.logoContainer}>
            <img src="/logo.png" alt="Logo" className={classes.logoImage} />
            <Typography variant="h6" style={{ lineHeight: 0.95, display: 'flex', flexDirection: 'column', justifyContent: 'center' }} translate="no">
              <span className={classes.logoTextConsig}>CONSIG</span>
              <span className={classes.logoTextTech}>TECH</span>
            </Typography>
          </div>

          <Typography component="h1" variant="h4" style={{ fontWeight: 700, marginBottom: 30 }}>
            Login
          </Typography>

          <form className={classes.form} noValidate onSubmit={handlSubmit}>
            <Typography variant="subtitle2" style={{ fontWeight: 600, marginBottom: 8, color: '#333' }}>
              E-mail
            </Typography>
            <TextField
              className={classes.input}
              variant="outlined"
              margin="normal"
              required
              fullWidth
              id="email"
              placeholder="seuemail@exemplo.com"
              name="email"
              value={user.email}
              onChange={handleChangeInput}
              autoComplete="email"
              autoFocus
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <MailOutline style={{ color: '#999' }} />
                  </InputAdornment>
                ),
              }}
            />

            <Typography variant="subtitle2" style={{ fontWeight: 600, marginTop: 16, marginBottom: 8, color: '#333' }}>
              Senha
            </Typography>
            <TextField
              className={classes.input}
              variant="outlined"
              margin="normal"
              required
              fullWidth
              name="password"
              placeholder="••••••••"
              id="password"
              value={user.password}
              onChange={handleChangeInput}
              autoComplete="current-password"
              type={showPassword ? 'text' : 'password'}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockOutlined style={{ color: '#999' }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label="toggle password visibility"
                      onClick={() => setShowPassword((e) => !e)}
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                )
              }}
            />

            <Button
              type="submit"
              fullWidth
              variant="contained"
              className={classes.submit}
            >
              Entrar
            </Button>
            
            {allowSignup && (
              <Grid container justifyContent="center" style={{ marginTop: 20 }}>
                <Grid item>
                  <Link href="#" variant="body2" component={RouterLink} to="/signup" style={{ color: '#1E9855', fontWeight: 'bold' }}>
                    Não tem uma conta? Cadastre-se
                  </Link>
                </Grid>
              </Grid>
            )}
          </form>
        </div>
      </Grid>

      {/* RIGHT SIDE - DARK BACKGROUND */}
      <Grid item xs={false} sm={4} md={7} className={classes.rightSide}>
        <div className={classes.blurredRocket} />
        
        <Typography component="h1" className={classes.rightSideTitle}>
          Bem-vindo à Consig Tech
        </Typography>
        <Typography className={classes.rightSideText}>
          A Consig Tech ajuda sua equipe a organizar e escalar seus atendimentos de forma inteligente. Junte-se a nós e comece a revolucionar suas vendas de consignado hoje mesmo.
        </Typography>
        <Typography className={classes.rightSideSubtitle}>
          Mais de 6 mil contratos fechados. Chegou a sua vez!
        </Typography>

        <div className={classes.card}>
          <Typography variant="h5" style={{ fontWeight: 700, marginBottom: 16 }}>
            Encontre as melhores oportunidades e feche mais contratos agora
          </Typography>
          <Typography variant="body2" style={{ color: '#aaa' }}>
            Seja um dos pioneiros a experimentar a maneira mais fácil e inteligente de gerenciar seus consignados e revolucionar seu negócio.
          </Typography>
          
          <div className={classes.avatarGroup}>
            <Avatar src="https://randomuser.me/api/portraits/women/44.jpg" className={classes.avatarItem} style={{ zIndex: 4 }} />
            <Avatar src="https://randomuser.me/api/portraits/men/32.jpg" className={classes.avatarItem} style={{ zIndex: 3 }} />
            <Avatar src="https://randomuser.me/api/portraits/women/68.jpg" className={classes.avatarItem} style={{ zIndex: 2 }} />
            <Avatar className={classes.avatarPlus} style={{ zIndex: 1 }}>+2k</Avatar>
          </div>
        </div>
      </Grid>
    </Grid>
  );
};

export default Login;
