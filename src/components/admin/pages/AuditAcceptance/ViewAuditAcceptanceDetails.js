import { Grid, Box, Typography } from "@mui/material";

import ActionButton from '../../../global/common/ActionButton';

const ViewAuditAcceptanceDetails = ({ documentObj, downloadFile, onDelete }) => {
    if (!documentObj) {
        return (
            <Box sx={{ width: 'auto' }}>
                <Typography variant="h6">Loading...</Typography>
            </Box>
        );
    }

    return (
        <Box sx={{ width: '500px', maxWidth: '100%' }}>
            <Grid container spacing={2}>
                <Grid item sm={6}>
                    <Typography variant="h6">File Name:</Typography>
                </Grid>
                <Grid item sm={6}>
                    <Typography variant="h6">{documentObj.fileName}</Typography>
                    <ActionButton
                        label="Download Audit Acceptance"
                        color="primary"
                        onClick={downloadFile}
                    />
                    {onDelete && (
                        <ActionButton
                            label="Delete Audit Acceptance"
                            color="error"
                            onClick={onDelete}
                        />
                    )}
                </Grid>
            </Grid>
            <Grid container spacing={2}>
                <Grid item sm={6}>
                    <Typography variant="h6">Version:</Typography>
                </Grid>
                <Grid item sm={6}>
                    <Typography variant="h6">{documentObj.version}</Typography>
                </Grid>
            </Grid>
            <Grid container spacing={2}>
                <Grid item sm={6}>
                    <Typography variant="h6">Publish Date:</Typography>
                </Grid>
                <Grid item sm={6}>
                    <Typography variant="h6">{documentObj.publishDate}</Typography>
                </Grid>
            </Grid>
            <Grid container spacing={2}>
                <Grid item sm={6}>
                    <Typography variant="h6">Created At:</Typography>
                </Grid>
                <Grid item sm={6}>
                    <Typography variant="h6">{documentObj.created}</Typography>
                </Grid>
            </Grid>
            <Grid container spacing={2}>
                <Grid item sm={6}>
                    <Typography variant="h6">Updated At:</Typography>
                </Grid>
                <Grid item sm={6}>
                    <Typography variant="h6">{documentObj.updated}</Typography>
                </Grid>
            </Grid>
            <Grid container spacing={2}>
                <Grid item sm={6}>
                    <Typography variant="h6">Status:</Typography>
                </Grid>
                <Grid item sm={6}>
                    <Typography variant="h6">{documentObj.status}</Typography>
                </Grid>
            </Grid>
        </Box>
    );
};

export default ViewAuditAcceptanceDetails;
