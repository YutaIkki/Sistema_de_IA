import React, { useState, useEffect, useRef, useContext } from "react";

import * as Yup from "yup";
import { Formik, FieldArray, Form, Field } from "formik";
import { toast } from "react-toastify";

import { makeStyles } from "@material-ui/core/styles";
import { green } from "@material-ui/core/colors";
import Button from "@material-ui/core/Button";
import TextField from "@material-ui/core/TextField";
import Dialog from "@material-ui/core/Dialog";
import DialogActions from "@material-ui/core/DialogActions";
import DialogContent from "@material-ui/core/DialogContent";
import DialogTitle from "@material-ui/core/DialogTitle";
import Typography from "@material-ui/core/Typography";
import IconButton from "@material-ui/core/IconButton";
import DeleteOutlineIcon from "@material-ui/icons/DeleteOutline";
import CircularProgress from "@material-ui/core/CircularProgress";

import { i18n } from "../../translate/i18n";
import { AuthContext } from "../../context/Auth/AuthContext";

import api from "../../services/api";
import toastError from "../../errors/toastError";

const useStyles = makeStyles(theme => ({
	root: {
		display: "flex",
		flexWrap: "wrap",
	},
	textField: {
		marginRight: theme.spacing(1),
		flex: 1,
	},

	extraAttr: {
		display: "flex",
		justifyContent: "center",
		alignItems: "center",
	},

	btnWrapper: {
		position: "relative",
	},

	buttonProgress: {
		color: green[500],
		position: "absolute",
		top: "50%",
		left: "50%",
		marginTop: -12,
		marginLeft: -12,
	},
}));

const maskCPF = (value) => {
	return value
		.replace(/\D/g, "")
		.replace(/(\d{3})(\d)/, "$1.$2")
		.replace(/(\d{3})(\d)/, "$1.$2")
		.replace(/(\d{3})(\d{1,2})/, "$1-$2")
		.replace(/(-\d{2})\d+?$/, "$1");
};

const maskDate = (value) => {
	return value
		.replace(/\D/g, "")
		.replace(/(\d{2})(\d)/, "$1/$2")
		.replace(/(\d{2})(\d)/, "$1/$2")
		.replace(/(\d{4})\d+?$/, "$1");
};

const maskMoney = (value) => {
	let v = value.replace(/\D/g, "");
	if (!v) return "";
	v = (Number(v) / 100).toFixed(2).replace(".", ",");
	v = v.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
	return `R$ ${v}`;
};

const maskNumber = (value) => {
	return value.replace(/\D/g, "");
};

const ContactSchema = Yup.object().shape({
	name: Yup.string()
		.min(2, "Too Short!")
		.max(50, "Too Long!")
		.required("Required"),
	number: Yup.string().min(8, "Too Short!").max(50, "Too Long!"),
	email: Yup.string().email("Invalid email"),
});

const ContactModal = ({ open, onClose, contactId, initialValues, onSave }) => {
	const classes = useStyles();
	const isMounted = useRef(true);
	const { user } = useContext(AuthContext);

	const initialState = {
		name: "",
		number: "",
		email: "",
		cpf: "",
		dataNascimento: "",
		prazo: "",
		parcela: "",
		valorLiberado: "",
	};

	const [contact, setContact] = useState(initialState);

	useEffect(() => {
		return () => {
			isMounted.current = false;
		};
	}, []);

	useEffect(() => {
		const fetchContact = async () => {
			if (initialValues) {
				setContact(prevState => {
					return { ...prevState, ...initialValues };
				});
			}

			if (!contactId) return;

			try {
				const { data } = await api.get(`/contacts/${contactId}`);
				if (isMounted.current) {
					const fetchedContact = { ...initialState, ...data };
					if (!fetchedContact.number && initialValues?.number) {
						fetchedContact.number = initialValues.number;
					}
					if (!fetchedContact.name && initialValues?.name) {
						fetchedContact.name = initialValues.name;
					}
					const standardKeys = {
						"CPF": "cpf",
						"Data de Nascimento": "dataNascimento",
						"Prazo": "prazo",
						"Parcela": "parcela",
						"Valor Liberado": "valorLiberado",
						"Banco": "banco"
					};
					const remainingExtraInfo = [];
					if (fetchedContact.extraInfo) {
						fetchedContact.extraInfo.forEach(info => {
							if (standardKeys[info.name]) {
								fetchedContact[standardKeys[info.name]] = info.value;
							} else {
								remainingExtraInfo.push(info);
							}
						});
					}
					fetchedContact.extraInfo = remainingExtraInfo;
					setContact(fetchedContact);
				}
			} catch (err) {
				toastError(err);
			}
		};

		fetchContact();
	}, [contactId, open, initialValues]);

	const handleClose = () => {
		onClose();
		setContact(initialState);
	};

	const handleSaveContact = async values => {
		const submitValues = { ...values };
		const standardInfo = [];
		if (submitValues.cpf) standardInfo.push({ name: "CPF", value: submitValues.cpf });
		if (submitValues.dataNascimento) standardInfo.push({ name: "Data de Nascimento", value: submitValues.dataNascimento });
		if (submitValues.prazo) standardInfo.push({ name: "Prazo", value: submitValues.prazo });
		if (submitValues.parcela) standardInfo.push({ name: "Parcela", value: submitValues.parcela });
		if (submitValues.valorLiberado) standardInfo.push({ name: "Valor Liberado", value: submitValues.valorLiberado });
		if (submitValues.banco) standardInfo.push({ name: "Banco", value: submitValues.banco });

		submitValues.extraInfo = [...standardInfo, ...(submitValues.extraInfo || [])];
		
		delete submitValues.cpf;
		delete submitValues.dataNascimento;
		delete submitValues.prazo;
		delete submitValues.parcela;
		delete submitValues.valorLiberado;
		delete submitValues.banco;

		if (submitValues.number) {
			submitValues.number = submitValues.number.replace(/\D/g, "");
		}
		if (!submitValues.number) {
			delete submitValues.number;
		}

		try {
			if (contactId) {
				const { data } = await api.put(`/contacts/${contactId}`, submitValues);
				console.log("Save success (edit):", data);
				handleClose();
			} else {
				const { data } = await api.post("/contacts", submitValues);
				console.log("Save success (add):", data);
				if (onSave) {
					onSave(data);
				}
				handleClose();
			}
			toast.success(i18n.t("contactModal.success"));
		} catch (err) {
			console.error("Save error:", err);
			toastError(err);
		}
	};

	return (
		<div className={classes.root}>
			<Dialog open={open} onClose={handleClose} maxWidth="lg" scroll="paper">
				<DialogTitle id="form-dialog-title">
					{contactId
						? `${i18n.t("contactModal.title.edit")}`
						: `${i18n.t("contactModal.title.add")}`}
				</DialogTitle>
				<Formik
					initialValues={contact}
					enableReinitialize={true}
					validationSchema={ContactSchema}
					onSubmit={(values, actions) => {
						console.log("Submitting form:", values);
						setTimeout(() => {
							handleSaveContact(values);
							actions.setSubmitting(false);
						}, 400);
					}}
				>
					{({ values, errors, touched, isSubmitting, setFieldValue }) => (
						<Form>
							<DialogContent dividers>
								<Typography variant="subtitle1" gutterBottom>
									{i18n.t("contactModal.form.mainInfo")}
								</Typography>
								<Field
									as={TextField}
									label={i18n.t("contactModal.form.name")}
									name="name"
									autoFocus
									error={touched.name && Boolean(errors.name)}
									helperText={touched.name && errors.name}
									variant="outlined"
									margin="dense"
									className={classes.textField}
								/>
								<Field
									as={TextField}
									label={i18n.t("contactModal.form.number")}
									name="number"
									error={touched.number && Boolean(errors.number)}
									helperText={touched.number && errors.number}
									placeholder="5513912344321"
									variant="outlined"
									margin="dense"
								/>
								<div>
									<Field
										as={TextField}
										label={i18n.t("contactModal.form.email")}
										name="email"
										error={touched.email && Boolean(errors.email)}
										helperText={touched.email && errors.email}
										placeholder="Email address"
										fullWidth
										margin="dense"
										variant="outlined"
									/>
								</div>
								<Typography style={{ marginBottom: 8, marginTop: 12 }} variant="subtitle1">
									Dados Comerciais
								</Typography>
								<div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
									<TextField label="Banco" name="banco" variant="outlined" margin="dense" style={{ flex: 1, minWidth: "140px" }} value={values.banco || ""} onChange={(e) => setFieldValue("banco", e.target.value)} />
									<TextField label="CPF" name="cpf" variant="outlined" margin="dense" style={{ flex: 1, minWidth: "140px" }} value={values.cpf || ""} onChange={(e) => setFieldValue("cpf", maskCPF(e.target.value))} />
									<TextField label="Data de Nascimento" name="dataNascimento" variant="outlined" margin="dense" style={{ flex: 1, minWidth: "140px" }} value={values.dataNascimento || ""} onChange={(e) => setFieldValue("dataNascimento", maskDate(e.target.value))} />
									<TextField label="Prazo" name="prazo" variant="outlined" margin="dense" style={{ flex: 1, minWidth: "140px" }} value={values.prazo || ""} onChange={(e) => setFieldValue("prazo", maskNumber(e.target.value))} />
									<TextField label="Parcela" name="parcela" variant="outlined" margin="dense" style={{ flex: 1, minWidth: "140px" }} value={values.parcela || ""} onChange={(e) => setFieldValue("parcela", maskMoney(e.target.value))} />
									<TextField label="Valor Liberado" name="valorLiberado" variant="outlined" margin="dense" style={{ flex: 1, minWidth: "140px" }} value={values.valorLiberado || ""} onChange={(e) => setFieldValue("valorLiberado", maskMoney(e.target.value))} />
								</div>
								<Typography
									style={{ marginBottom: 8, marginTop: 12 }}
									variant="subtitle1"
								>
									{i18n.t("contactModal.form.extraInfo")}
								</Typography>

								<FieldArray name="extraInfo">
									{({ push, remove }) => (
										<>
											{values.extraInfo &&
												values.extraInfo.length > 0 &&
												values.extraInfo.map((info, index) => (
													<div
														className={classes.extraAttr}
														key={`${index}-info`}
													>
														<Field
															as={TextField}
															label={i18n.t("contactModal.form.extraName")}
															name={`extraInfo[${index}].name`}
															variant="outlined"
															margin="dense"
															className={classes.textField}
														/>
														<Field
															as={TextField}
															label={i18n.t("contactModal.form.extraValue")}
															name={`extraInfo[${index}].value`}
															variant="outlined"
															margin="dense"
															className={classes.textField}
														/>
														<IconButton
															size="small"
															onClick={() => remove(index)}
														>
															<DeleteOutlineIcon />
														</IconButton>
													</div>
												))}
											{user.profile === "admin" && (
												<div className={classes.extraAttr}>
													<Button
														style={{ flex: 1, marginTop: 8 }}
														variant="outlined"
														color="primary"
														onClick={() => push({ name: "", value: "" })}
													>
														{`+ ${i18n.t("contactModal.buttons.addExtraInfo")}`}
													</Button>
												</div>
											)}
										</>
									)}
								</FieldArray>
							</DialogContent>
							<DialogActions>
								<Button
									onClick={handleClose}
									color="secondary"
									disabled={isSubmitting}
									variant="outlined"
								>
									{i18n.t("contactModal.buttons.cancel")}
								</Button>
								<Button
									type="submit"
									color="primary"
									disabled={isSubmitting}
									variant="contained"
									className={classes.btnWrapper}
								>
									{contactId
										? `${i18n.t("contactModal.buttons.okEdit")}`
										: `${i18n.t("contactModal.buttons.okAdd")}`}
									{isSubmitting && (
										<CircularProgress
											size={24}
											className={classes.buttonProgress}
										/>
									)}
								</Button>
							</DialogActions>
						</Form>
					)}
				</Formik>
			</Dialog>
		</div>
	);
};

export default ContactModal;
