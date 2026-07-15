import React, { useContext, useState, useEffect, useCallback } from "react"

import {
	Paper,
	Container,
	Grid,
	Typography,
	Select,
	MenuItem,
	InputLabel,
	FormControl,
	Button,
	Box,
	CircularProgress,
} from "@material-ui/core"
import { makeStyles } from "@material-ui/core/styles"
import {
	FilterList,
	ConfirmationNumber,
	HourglassEmpty,
	MeetingRoom,
	CheckCircleOutline,
} from "@material-ui/icons"

import { AuthContext } from "../../context/Auth/AuthContext"
import { WhatsAppsContext } from "../../context/WhatsApp/WhatsAppsContext"
import { i18n } from "../../translate/i18n"
import api from "../../services/api"

import Chart from "./Chart"

const useStyles = makeStyles(theme => ({
	container: {
		paddingTop: theme.spacing(3),
		paddingBottom: theme.spacing(4),
	},
	filterBar: {
		display: "flex",
		alignItems: "center",
		flexWrap: "wrap",
		gap: theme.spacing(2),
		padding: theme.spacing(2, 3),
		marginBottom: theme.spacing(3),
		borderRadius: "12px",
		backgroundColor: theme.palette.background.paper,
		boxShadow:
			theme.palette.type === "dark"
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
	cardGrid: {
		marginBottom: theme.spacing(3),
	},
	statCard: {
		padding: theme.spacing(2.5, 3),
		borderRadius: "14px",
		backgroundColor: theme.palette.background.paper,
		boxShadow:
			theme.palette.type === "dark"
				? "0 4px 12px rgba(0,0,0,.3)"
				: "0 4px 12px rgba(0,0,0,.06)",
		border: "none",
		display: "flex",
		flexDirection: "column",
		gap: theme.spacing(0.5),
		transition: "transform 0.2s ease, box-shadow 0.2s ease",
		"&:hover": {
			transform: "translateY(-3px)",
			boxShadow:
				theme.palette.type === "dark"
					? "0 8px 20px rgba(0,0,0,.4)"
					: "0 8px 20px rgba(0,0,0,.1)",
		},
	},
	cardHeader: {
		display: "flex",
		alignItems: "center",
		justifyContent: "space-between",
	},
	cardTitle: {
		fontSize: "0.85rem",
		fontWeight: 600,
		color: theme.palette.text.secondary,
		letterSpacing: "0.02em",
	},
	cardIconBox: {
		width: 36,
		height: 36,
		borderRadius: "10px",
		display: "flex",
		alignItems: "center",
		justifyContent: "center",
	},
	cardNumber: {
		fontSize: "2.2rem",
		fontWeight: 800,
		lineHeight: 1.1,
		minHeight: 38,
		display: "flex",
		alignItems: "center",
	},
	cardLabel: {
		fontSize: "0.78rem",
		fontWeight: 500,
		color: theme.palette.text.disabled,
	},
	cardFooter: {
		fontSize: "0.75rem",
		color: theme.palette.text.disabled,
		marginTop: theme.spacing(0.5),
	},
	chartPaper: {
		padding: theme.spacing(3),
		borderRadius: "14px",
		backgroundColor: theme.palette.background.paper,
		boxShadow:
			theme.palette.type === "dark"
				? "0 4px 12px rgba(0,0,0,.3)"
				: "0 4px 12px rgba(0,0,0,.06)",
		border: "none",
		height: 280,
		display: "flex",
		overflow: "auto",
		flexDirection: "column",
	},
}))

/* ── Helper: converte filtro de data para ISO ── */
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

const Dashboard = () => {
	const classes = useStyles()

	const { user } = useContext(AuthContext)
	const { whatsApps } = useContext(WhatsAppsContext)

	const [queuesList, setQueuesList] = useState([])
	const [tagsList, setTagsList] = useState([])

	const [dateFilter, setDateFilter] = useState("")
	const [connectionFilter, setConnectionFilter] = useState("")
	const [queueFilter, setQueueFilter] = useState("")
	const [tagFilter, setTagFilter] = useState("")

	const [appliedFilters, setAppliedFilters] = useState({
		dateFilter: "",
		connectionFilter: "",
		queueFilter: "",
		tagFilter: "",
	})

	const [openCount, setOpenCount] = useState(0)
	const [pendingCount, setPendingCount] = useState(0)
	const [closedCount, setClosedCount] = useState(0)
	const [loading, setLoading] = useState(true)

	useEffect(() => {
		const fetchData = async () => {
			try {
				const [queuesRes, tagsRes] = await Promise.all([
					api.get("/queue"),
					api.get("/tags"),
				])
				setQueuesList(queuesRes.data)
				setTagsList(tagsRes.data)
			} catch (err) {
				console.error(err)
			}
		}
		fetchData()
	}, [])

	const buildParams = useCallback(
		(status) => {
			let userQueueIds = []
			if (user.queues && user.queues.length > 0) {
				userQueueIds = user.queues.map(q => q.id)
			}

			const params = {
				status,
				showAll: "true",
				withUnreadMessages: "false",
				queueIds: JSON.stringify(userQueueIds),
			}

			// Date filter: uses dateFrom param for range-based filtering
			const df = appliedFilters.dateFilter
			if (df) {
				const dateISO = getDateFromISO(df)
				if (dateISO) {
					if (df === "today" || df === "yesterday") {
						// Single day: use the existing "date" param
						params.date = dateISO
					} else {
						// Range (week, month): use new "dateFrom" param
						params.dateFrom = dateISO
					}
				}
			}

			if (appliedFilters.connectionFilter) {
				params.whatsapps = String(appliedFilters.connectionFilter)
			}
			if (appliedFilters.queueFilter) {
				params.queues = String(appliedFilters.queueFilter)
			}
			if (appliedFilters.tagFilter) {
				params.tags = String(appliedFilters.tagFilter)
			}

			return params
		},
		[appliedFilters, user.queues]
	)

	useEffect(() => {
		const fetchCounts = async () => {
			setLoading(true)
			try {
				const [openRes, pendingRes, closedRes] = await Promise.all([
					api.get("/tickets", { params: buildParams("open") }),
					api.get("/tickets", { params: buildParams("pending") }),
					api.get("/tickets", { params: buildParams("closed") }),
				])
				setOpenCount(openRes.data.count)
				setPendingCount(pendingRes.data.count)
				setClosedCount(closedRes.data.count)
			} catch (err) {
				console.error(err)
			}
			setLoading(false)
		}
		fetchCounts()
	}, [buildParams])

	const handleApplyFilters = () => {
		setAppliedFilters({
			dateFilter,
			connectionFilter,
			queueFilter,
			tagFilter,
		})
	}

	const totalCount = openCount + pendingCount

	const cards = [
		{
			title: "Total",
			count: totalCount,
			label: "Tickets",
			footer: `Ativos: ${totalCount}`,
			color: "#3b82f6",
			bgColor: "rgba(59,130,246,.1)",
			icon: ConfirmationNumber,
		},
		{
			title: "Em espera",
			count: pendingCount,
			label: "Tickets",
			footer: `Aguardando: ${pendingCount}`,
			color: "#10b981",
			bgColor: "rgba(16,185,129,.1)",
			icon: HourglassEmpty,
		},
		{
			title: "Em aberto",
			count: openCount,
			label: "Tickets",
			footer: "Em atendimento",
			color: "#f59e0b",
			bgColor: "rgba(245,158,11,.1)",
			icon: MeetingRoom,
		},
		{
			title: "Resolvidos",
			count: closedCount,
			label: "Tickets",
			footer: `Resolvidos: ${closedCount}`,
			color: "#ef4444",
			bgColor: "rgba(239,68,68,.1)",
			icon: CheckCircleOutline,
		},
	]

	return (
		<div>
			<Container maxWidth="lg" className={classes.container}>
				{/* ── Filter Bar ── */}
				<Box className={classes.filterBar}>
					<FormControl variant="outlined" size="small" className={classes.formControl}>
						<InputLabel>Data</InputLabel>
						<Select
							value={dateFilter}
							onChange={e => setDateFilter(e.target.value)}
							label="Data"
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
						startIcon={<FilterList />}
						onClick={handleApplyFilters}
					>
						Aplicar filtros
					</Button>
				</Box>

				{/* ── Stat Cards ── */}
				<Grid container spacing={3} className={classes.cardGrid}>
					{cards.map((card, idx) => {
						const Icon = card.icon
						return (
							<Grid item xs={12} sm={6} md={3} key={idx}>
								<Paper className={classes.statCard} variant="outlined">
									<div className={classes.cardHeader}>
										<Typography className={classes.cardTitle}>
											{card.title}
										</Typography>
										<Box
											className={classes.cardIconBox}
											style={{ backgroundColor: card.bgColor }}
										>
											<Icon style={{ color: card.color, fontSize: 20 }} />
										</Box>
									</div>
									<Typography
										className={classes.cardNumber}
										style={{ color: card.color }}
									>
										{loading ? (
											<CircularProgress size={28} style={{ color: card.color }} />
										) : (
											card.count
										)}
									</Typography>
									<Typography className={classes.cardLabel}>
										{card.label}
									</Typography>
									<Typography className={classes.cardFooter}>
										{card.footer}
									</Typography>
								</Paper>
							</Grid>
						)
					})}
				</Grid>

				{/* ── Chart ── */}
				<Grid container spacing={3}>
					<Grid item xs={12}>
						<Paper className={classes.chartPaper} variant="outlined">
							<Chart />
						</Paper>
					</Grid>
				</Grid>
			</Container>
		</div>
	)
}

export default Dashboard