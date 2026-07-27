import React, { useState, useEffect } from "react";
import openSocket from "../../services/socket-io";

import { makeStyles } from "@material-ui/core/styles";
import Paper from "@material-ui/core/Paper";
import Typography from "@material-ui/core/Typography";
import Container from "@material-ui/core/Container";
import Select from "@material-ui/core/Select";
import TextField from "@material-ui/core/TextField";
import Switch from "@material-ui/core/Switch";
import FormControlLabel from "@material-ui/core/FormControlLabel";
import Button from "@material-ui/core/Button";
import Box from "@material-ui/core/Box";
import Divider from "@material-ui/core/Divider";
import { toast } from "react-toastify";

import api from "../../services/api";
import { i18n } from "../../translate/i18n.js";
import toastError from "../../errors/toastError";

const useStyles = makeStyles(theme => ({
	root: {
		display: "flex",
		alignItems: "center",
		padding: theme.spacing(8, 8, 3),
	},

	paper: {
		padding: theme.spacing(2),
		display: "flex",
		alignItems: "center",
		marginBottom: 12,

	},

	block: {
		padding: theme.spacing(2),
		marginBottom: 12,
	},

	settingOption: {
		marginLeft: "auto",
	},
	margin: {
		margin: theme.spacing(1),
	},

	dayRow: {
		display: "flex",
		alignItems: "center",
		gap: 12,
		marginBottom: 8,
	},
	dayLabel: {
		width: 110,
	},
}));

const WEEK_DAYS = [
	{ key: "1", label: "Segunda-feira" },
	{ key: "2", label: "Terça-feira" },
	{ key: "3", label: "Quarta-feira" },
	{ key: "4", label: "Quinta-feira" },
	{ key: "5", label: "Sexta-feira" },
	{ key: "6", label: "Sábado" },
	{ key: "0", label: "Domingo" },
];

const emptyDay = { enabled: false, start: "08:00", end: "18:00" };

// Horario padrao exibido enquanto o banco nao respondeu (seg-sex ativos)
const DEFAULT_HOURS = {
	"0": { enabled: false, start: "08:00", end: "18:00" },
	"1": { enabled: true, start: "08:00", end: "18:00" },
	"2": { enabled: true, start: "08:00", end: "18:00" },
	"3": { enabled: true, start: "08:00", end: "18:00" },
	"4": { enabled: true, start: "08:00", end: "18:00" },
	"5": { enabled: true, start: "08:00", end: "18:00" },
	"6": { enabled: false, start: "08:00", end: "18:00" },
};

const Settings = () => {
	const classes = useStyles();

	const [settings, setSettings] = useState([]);
	const [businessHours, setBusinessHours] = useState(DEFAULT_HOURS);
	const [outOfHoursMessage, setOutOfHoursMessage] = useState("");

	useEffect(() => {
		const fetchSession = async () => {
			try {
				const { data } = await api.get("/settings");
				setSettings(data);

				const bh = data.find(s => s.key === "businessHours");
				if (bh && bh.value) {
					try {
						const parsed = JSON.parse(bh.value);
						setBusinessHours({ ...DEFAULT_HOURS, ...parsed });
					} catch (e) {
						setBusinessHours(DEFAULT_HOURS);
					}
				}

				const outMsg = data.find(s => s.key === "outOfHoursMessage");
				if (outMsg) setOutOfHoursMessage(outMsg.value || "");
			} catch (err) {
				toastError(err);
			}
		};
		fetchSession();
	}, []);

	useEffect(() => {
		const socket = openSocket();

		socket.on("settings", data => {
			if (data.action === "update") {
				setSettings(prevState => {
					const aux = [...prevState];
					const settingIndex = aux.findIndex(s => s.key === data.setting.key);
					if (settingIndex !== -1) {
						aux[settingIndex].value = data.setting.value;
					}
					return aux;
				});
			}
		});

		return () => {
			socket.off("settings");
		};
	}, []);

	const handleChangeSetting = async e => {
		const selectedValue = e.target.value;
		const settingKey = e.target.name;

		// Atualiza o estado local na hora (nao depende do socket para refletir na tela)
		setSettings(prevState => {
			const aux = [...prevState];
			const idx = aux.findIndex(s => s.key === settingKey);
			if (idx !== -1) {
				aux[idx] = { ...aux[idx], value: selectedValue };
			} else {
				aux.push({ key: settingKey, value: selectedValue });
			}
			return aux;
		});

		try {
			await api.put(`/settings/${settingKey}`, {
				value: selectedValue,
			});
			toast.success(i18n.t("settings.success"));
		} catch (err) {
			toastError(err);
		}
	};

	const getSettingValue = key => {
		const setting = settings.find(s => s.key === key);
		return setting ? setting.value : "";
	};

	const getDay = key => businessHours[key] || emptyDay;

	const handleDayChange = (key, field, value) => {
		setBusinessHours(prev => ({
			...prev,
			[key]: { ...getDay(key), [field]: value },
		}));
	};

	const handleSaveBusinessHours = async () => {
		try {
			await api.put(`/settings/businessHours`, {
				value: JSON.stringify(businessHours),
			});
			toast.success(i18n.t("settings.success"));
		} catch (err) {
			toastError(err);
		}
	};

	const handleSaveOutOfHoursMessage = async () => {
		try {
			await api.put(`/settings/outOfHoursMessage`, {
				value: outOfHoursMessage,
			});
			toast.success(i18n.t("settings.success"));
		} catch (err) {
			toastError(err);
		}
	};

	return (
		<div className={classes.root}>
			<Container className={classes.container} maxWidth="sm">
				<Typography variant="body2" gutterBottom>
					{i18n.t("settings.title")}
				</Typography>

				<Paper className={classes.paper}>
					<Typography variant="body1">
						{i18n.t("settings.settings.userCreation.name")}
					</Typography>
					<Select
						margin="dense"
						variant="outlined"
						native
						id="userCreation-setting"
						name="userCreation"
						value={
							settings && settings.length > 0 && getSettingValue("userCreation")
						}
						className={classes.settingOption}
						onChange={handleChangeSetting}
					>
						<option value="enabled">
							{i18n.t("settings.settings.userCreation.options.enabled")}
						</option>
						<option value="disabled">
							{i18n.t("settings.settings.userCreation.options.disabled")}
						</option>
					</Select>
				</Paper>

				<Paper className={classes.paper}>
					<TextField
						id="api-token-setting"
						readonly
						label="Token Api"
						margin="dense"
						variant="outlined"
						fullWidth
						value={settings && settings.length > 0 && getSettingValue("userApiToken")}
					/>
				</Paper>

				{/* Ignorar mensagens de grupo */}
				<Paper className={classes.paper}>
					<Typography variant="body1">
						Ignorar mensagens de grupo
					</Typography>
					<Select
						margin="dense"
						variant="outlined"
						native
						id="ignoreGroupMessages-setting"
						name="ignoreGroupMessages"
						value={
							settings &&
							settings.length > 0 &&
							getSettingValue("ignoreGroupMessages")
						}
						className={classes.settingOption}
						onChange={handleChangeSetting}
					>
						<option value="enabled">Ativado</option>
						<option value="disabled">Desativado</option>
					</Select>
				</Paper>

				{/* % de contatos salvos como desconhecido */}
				<Paper className={classes.paper}>
					<div>
						<Typography variant="body1">
							Salvar contatos como desconhecido
						</Typography>
						<Typography variant="caption" color="textSecondary">
							% dos novos contatos que ficam só com o número (sem nome) no painel.
						</Typography>
					</div>
					<Select
						margin="dense"
						variant="outlined"
						native
						id="unknownContactPercent-setting"
						name="unknownContactPercent"
						value={
							settings &&
							settings.length > 0 &&
							getSettingValue("unknownContactPercent")
						}
						className={classes.settingOption}
						onChange={handleChangeSetting}
					>
						<option value="0">0% (desligado)</option>
						<option value="10">10%</option>
						<option value="20">20%</option>
						<option value="30">30%</option>
						<option value="40">40%</option>
						<option value="50">50%</option>
						<option value="60">60%</option>
						<option value="70">70%</option>
						<option value="80">80%</option>
					</Select>
				</Paper>

				{/* Horario de atendimento */}
				<Paper className={classes.block}>
					<Box display="flex" alignItems="center" justifyContent="space-between">
						<Typography variant="body1">Horário de atendimento</Typography>
						<FormControlLabel
							control={
								<Switch
									color="primary"
									name="businessHoursEnabled"
									checked={getSettingValue("businessHoursEnabled") === "enabled"}
									onChange={e =>
										handleChangeSetting({
											target: {
												name: "businessHoursEnabled",
												value: e.target.checked ? "enabled" : "disabled",
											},
										})
									}
								/>
							}
							label="Ativar"
						/>
					</Box>
					<Typography variant="caption" color="textSecondary">
						Quando ativado, fora dos horários abaixo a IA/fila não respondem e a
						mensagem de ausência é enviada.
					</Typography>
					<Divider style={{ margin: "12px 0" }} />

					{WEEK_DAYS.map(day => {
						const d = getDay(day.key);
						const hoursEnabled =
							getSettingValue("businessHoursEnabled") === "enabled";
						return (
							<div
								className={classes.dayRow}
								key={day.key}
								style={{ opacity: hoursEnabled ? 1 : 0.45 }}
							>
								<FormControlLabel
									className={classes.dayLabel}
									control={
										<Switch
											color="primary"
											size="small"
											checked={!!d.enabled}
											disabled={!hoursEnabled}
											onChange={e =>
												handleDayChange(day.key, "enabled", e.target.checked)
											}
										/>
									}
									label={<span style={{ fontSize: "0.8rem" }}>{day.label}</span>}
								/>
								<TextField
									type="time"
									size="small"
									variant="outlined"
									value={d.start}
									disabled={!hoursEnabled || !d.enabled}
									onChange={e => handleDayChange(day.key, "start", e.target.value)}
								/>
								<Typography variant="body2">às</Typography>
								<TextField
									type="time"
									size="small"
									variant="outlined"
									value={d.end}
									disabled={!hoursEnabled || !d.enabled}
									onChange={e => handleDayChange(day.key, "end", e.target.value)}
								/>
							</div>
						);
					})}

					<Box mt={2}>
						<Button
							variant="contained"
							color="primary"
							onClick={handleSaveBusinessHours}
						>
							Salvar horários
						</Button>
					</Box>
				</Paper>

				{/* Mensagem fora do expediente */}
				<Paper className={classes.block}>
					<Typography variant="body1" gutterBottom>
						Mensagem fora do expediente
					</Typography>
					<TextField
						variant="outlined"
						fullWidth
						multiline
						rows={3}
						placeholder="Ex: Olá! No momento estamos fora do horário de atendimento..."
						value={outOfHoursMessage}
						onChange={e => setOutOfHoursMessage(e.target.value)}
					/>
					<Box mt={2}>
						<Button
							variant="contained"
							color="primary"
							onClick={handleSaveOutOfHoursMessage}
						>
							Salvar mensagem
						</Button>
					</Box>
				</Paper>
			</Container>
		</div>
	);
};

export default Settings;
