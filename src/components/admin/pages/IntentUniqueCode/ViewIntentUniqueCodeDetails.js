import { useState } from "react";
import { Button, Grid, Box, Typography } from "@mui/material";
import showAlert from "../../../global/common/MessageBox/AlertService";

const ViewIntentUniqueCodeDetails = ({ intentUniqueCodeObj, onRegenerate }) => {
    const [record, setRecord] = useState(intentUniqueCodeObj);
    const [isBusy, setBusy] = useState(false);

    const regenerate = async () => {
        setBusy(true);
        const updated = await onRegenerate(record.uniqueCodeId);
        if (updated) {
            setRecord(updated);
        }
        setBusy(false);
    };

    const confirmRegenerate = () => {
        showAlert({
            messageTitle: 'Regenerate Code',
            messageContent: 'Are you sure you want to regenerate the unique code?',
            confirmText: 'Yes',
            closeText: 'No',
            onConfirm: regenerate,
            enableHeaderCloseBtn: true,
            disableOutsideKeyDown: true,
        });
    };

    if (!record) {
        return (
            <Box sx={{ width: 'auto' }}>
                <Typography variant="h6">No record found</Typography>
            </Box>
        );
    }

    return (
        <Box sx={{ width: 'auto' }}>
            
            <Grid container spacing={2}>
                <Grid item sm={6}>
                    <Typography variant="h6" color="primary.tabletext">Intent Code:</Typography>
                </Grid>
                <Grid item sm={6}>
                    <Typography variant="h6">{record.uniqueCode}</Typography>
                </Grid>
            </Grid>

            <Grid container spacing={2}>
                <Grid item sm={6}>
                    <Typography variant="h6" color="primary.tabletext">Email Id:</Typography>
                </Grid>
                <Grid item sm={6}>
                    <Typography variant="h6">{record.emailId}</Typography>
                </Grid>
            </Grid>

            <Grid container spacing={2}>
                <Grid item sm={6}>
                    <Typography variant="h6" color="primary.tabletext">Mobile:</Typography>
                </Grid>
                <Grid item sm={6}>
                    <Typography variant="h6">{record.mobileNo}</Typography>
                </Grid>
            </Grid>

            <Grid container spacing={2}>
                <Grid item sm={6}>
                    <Typography variant="h6" color="primary.tabletext">Created At:</Typography>
                </Grid>
                <Grid item sm={6}>
                    <Typography variant="h6">{record.created}</Typography>
                </Grid>
            </Grid>

            <Grid container spacing={2}>
                <Grid item sm={6}>
                    <Typography variant="h6" color="primary.tabletext">Updated At:</Typography>
                </Grid>
                <Grid item sm={6}>
                    <Typography variant="h6">{record.updated}</Typography>
                </Grid>
            </Grid>

            <Grid container spacing={2}>
                <Grid item sm={6}>
                    <Typography variant="h6" color="primary.tabletext">Status:</Typography>
                </Grid>
                <Grid item sm={6}>
                    <Typography variant="h6">{record.status}</Typography>
                </Grid>
            </Grid>

            {record.status === 'Active' && onRegenerate && (
                <Box sx={{ mt: 2, textAlign: 'center' }}>
                    <Button variant="contained" onClick={confirmRegenerate} disabled={isBusy}>
                        {isBusy ? 'Please wait...' : 'Regenerate Unique Code'}
                    </Button>
                </Box>
            )}
        </Box>
    );
}

export default ViewIntentUniqueCodeDetails;
