import React, { useEffect, useState } from "react";
import QRCode from "qrcode.react";
import openSocket from "../../services/socket-io";
import toastError from "../../errors/toastError";

import { Dialog, DialogContent, Paper, Typography, Box, CircularProgress, IconButton } from "@material-ui/core";
import CloseIcon from '@material-ui/icons/Close';
import CropFreeIcon from '@material-ui/icons/CropFree';
import { makeStyles } from "@material-ui/core/styles";
import { i18n } from "../../translate/i18n";
import api from "../../services/api";

const useStyles = makeStyles((theme) => ({
  dialogPaper: {
    borderRadius: "16px",
    padding: theme.spacing(1),
    background: theme.palette.type === "dark" 
      ? "linear-gradient(145deg, #1e293b, #0f172a)" 
      : "linear-gradient(145deg, #ffffff, #f3f4f6)",
    boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
  },
  dialogContent: {
    padding: theme.spacing(3),
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  closeButton: {
    position: "absolute",
    right: theme.spacing(1),
    top: theme.spacing(1),
    color: theme.palette.grey[500],
  },
  header: {
    display: "flex",
    alignItems: "center",
    gap: theme.spacing(1),
    marginBottom: theme.spacing(3),
    color: theme.palette.primary.main,
  },
  qrContainer: {
    background: "#fff",
    padding: theme.spacing(3),
    borderRadius: "12px",
    boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    overflow: "hidden",
    minHeight: 256,
    minWidth: 256,
  },
  scanAnimation: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "2px",
    background: theme.palette.primary.main,
    boxShadow: `0 0 10px 2px ${theme.palette.primary.main}`,
    animation: "$scan 2.5s infinite linear",
  },
  "@keyframes scan": {
    "0%": { top: "0%" },
    "50%": { top: "100%" },
    "100%": { top: "0%" }
  },
  loadingContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: theme.spacing(2),
    color: theme.palette.text.secondary,
  }
}));

const QrcodeModal = ({ open, onClose, whatsAppId }) => {
	const classes = useStyles();
	const [qrCode, setQrCode] = useState("");

	useEffect(() => {
		const fetchSession = async () => {
			if (!whatsAppId) return;

			try {
				const { data } = await api.get(`/whatsapp/${whatsAppId}`);
				setQrCode(data.qrcode);
			} catch (err) {
				toastError(err);
			}
		};
		fetchSession();
	}, [whatsAppId]);

	useEffect(() => {
		if (!whatsAppId) return;
		const socket = openSocket();

		socket.on("whatsappSession", data => {
			if (data.action === "update" && data.session.id === whatsAppId) {
				setQrCode(data.session.qrcode);
			}

			if (data.action === "update" && data.session.qrcode === "") {
				onClose();
			}
		});

		return () => {
			socket.off("whatsappSession");
		};
	}, [whatsAppId, onClose]);

	return (
		<Dialog 
			open={open} 
			onClose={onClose} 
			maxWidth="sm" 
			fullWidth
			PaperProps={{ className: classes.dialogPaper }}
		>
			<DialogContent className={classes.dialogContent}>
				<IconButton className={classes.closeButton} onClick={onClose}>
					<CloseIcon />
				</IconButton>
				
				<Box className={classes.header}>
					<CropFreeIcon fontSize="large" />
					<Typography variant="h5" style={{ fontWeight: 600 }}>
						{i18n.t("qrCode.message")}
					</Typography>
				</Box>

				<Box className={classes.qrContainer}>
					{qrCode ? (
						<>
							<QRCode value={qrCode} size={256} />
							<div className={classes.scanAnimation} />
						</>
					) : (
						<Box className={classes.loadingContainer}>
							<CircularProgress size={40} thickness={4} />
							<Typography variant="body2">Aguardando QR Code...</Typography>
						</Box>
					)}
				</Box>
				
				<Typography variant="body2" color="textSecondary" style={{ marginTop: 24, textAlign: "center" }}>
					Abra o WhatsApp no seu celular, vá em Aparelhos Conectados e aponte a câmera para a tela.
				</Typography>
			</DialogContent>
		</Dialog>
	);
};

export default React.memo(QrcodeModal);
