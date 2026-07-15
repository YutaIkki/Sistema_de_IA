import React, { useState } from "react";

import * as Yup from "yup";
import { useHistory } from "react-router-dom";
import { Link as RouterLink } from "react-router-dom";
import { toast } from "react-toastify";
import { Formik, Form, Field } from "formik";

import {
	Button,
	CssBaseline,
	TextField,
	Grid,
	Typography,
	InputAdornment,
	IconButton,
	Link,
	Paper,
	Avatar
} from '@material-ui/core';

import { LockOutlined, MailOutline, PersonOutline, Visibility, VisibilityOff } from '@material-ui/icons';
import { makeStyles } from "@material-ui/core/styles";
import { i18n } from "../../translate/i18n";
import api from "../../services/api";
import toastError from "../../errors/toastError";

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

const UserSchema = Yup.object().shape({
	name: Yup.string()
		.min(2, "Muito Curto!")
		.max(50, "Muito Longo!")
		.required("Obrigatório"),
	password: Yup.string().min(5, "Muito Curta!").max(50, "Muito Longa!"),
	email: Yup.string().email("E-mail inválido").required("Obrigatório"),
});

const SignUp = () => {
	const classes = useStyles();
	const history = useHistory();

	const initialState = { name: "", email: "", password: "" };
	const [showPassword, setShowPassword] = useState(false);
	const [user] = useState(initialState);

	const handleSignUp = async values => {
		try {
			await api.post("/auth/signup", values);
			toast.success(i18n.t("signup.toasts.success"));
			history.push("/login");
		} catch (err) {
			toastError(err);
		}
	};

	return (
    <Grid container className={classes.root}>
      <CssBaseline />
      
      {/* LEFT SIDE - SIGNUP FORM */}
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
            Cadastre-se
          </Typography>

          <Formik
            initialValues={user}
            enableReinitialize={true}
            validationSchema={UserSchema}
            onSubmit={(values, actions) => {
              setTimeout(() => {
                handleSignUp(values);
                actions.setSubmitting(false);
              }, 400);
            }}
          >
            {({ touched, errors, isSubmitting }) => (
              <Form className={classes.form}>
                <Typography variant="subtitle2" style={{ fontWeight: 600, marginBottom: 8, color: '#333' }}>
                  Nome
                </Typography>
                <Field
                  as={TextField}
                  className={classes.input}
                  variant="outlined"
                  margin="normal"
                  required
                  fullWidth
                  id="name"
                  name="name"
                  placeholder="Seu nome completo"
                  error={touched.name && Boolean(errors.name)}
                  helperText={touched.name && errors.name}
                  autoComplete="name"
                  autoFocus
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PersonOutline style={{ color: '#999' }} />
                      </InputAdornment>
                    ),
                  }}
                />

                <Typography variant="subtitle2" style={{ fontWeight: 600, marginTop: 8, marginBottom: 8, color: '#333' }}>
                  E-mail
                </Typography>
                <Field
                  as={TextField}
                  className={classes.input}
                  variant="outlined"
                  margin="normal"
                  required
                  fullWidth
                  id="email"
                  name="email"
                  placeholder="seuemail@exemplo.com"
                  error={touched.email && Boolean(errors.email)}
                  helperText={touched.email && errors.email}
                  autoComplete="email"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <MailOutline style={{ color: '#999' }} />
                      </InputAdornment>
                    ),
                  }}
                />

                <Typography variant="subtitle2" style={{ fontWeight: 600, marginTop: 8, marginBottom: 8, color: '#333' }}>
                  Senha
                </Typography>
                <Field
                  as={TextField}
                  className={classes.input}
                  variant="outlined"
                  margin="normal"
                  required
                  fullWidth
                  name="password"
                  id="password"
                  placeholder="••••••••"
                  autoComplete="current-password"
                  error={touched.password && Boolean(errors.password)}
                  helperText={touched.password && errors.password}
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
                  disabled={isSubmitting}
                >
                  Cadastrar
                </Button>

                <Grid container justifyContent="center" style={{ marginTop: 20 }}>
                  <Grid item>
                    <Link href="#" variant="body2" component={RouterLink} to="/login" style={{ color: '#1E9855', fontWeight: 'bold' }}>
                      Já tem uma conta? Entrar
                    </Link>
                  </Grid>
                </Grid>
              </Form>
            )}
          </Formik>
        </div>
      </Grid>

      {/* RIGHT SIDE - DARK BACKGROUND */}
      <Grid item xs={false} sm={4} md={7} className={classes.rightSide}>
        <div className={classes.blurredRocket} />
        
        <Typography component="h1" className={classes.rightSideTitle}>
          Junte-se à Consig Tech
        </Typography>
        <Typography className={classes.rightSideText}>
          Crie sua conta em poucos segundos e tenha acesso à melhor plataforma de gestão para o seu negócio de consignados.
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

export default SignUp;
