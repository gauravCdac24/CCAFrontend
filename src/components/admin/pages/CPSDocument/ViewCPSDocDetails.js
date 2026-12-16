import { Grid, Box, Typography } from "@mui/material";

import ActionButton from '../../../global/common/ActionButton';

const ViewCPSDocDetails = ({ intentObj, downloadCPSDocFile, onDelete }) => {

    if (!intentObj) {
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
                    <Typography variant="h6">
                        {intentObj.fileName}
                    </Typography>
                    <ActionButton
                        label="Download CPS Document"
                        color="primary"
                        onClick={downloadCPSDocFile}
                    />
                    {onDelete && (
                        <ActionButton
                            label="Delete CPS Document"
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
                    <Typography variant="h6">{intentObj.version}</Typography>
                </Grid>
            </Grid>
            <Grid container spacing={2}>
                <Grid item sm={6}>
                    <Typography variant="h6">Publish Date:</Typography>
                </Grid>
                <Grid item sm={6}>
                    <Typography variant="h6">{intentObj.publishDate}</Typography>
                </Grid>
            </Grid>

            <Grid container spacing={2}>
                <Grid item sm={6}>
                    <Typography variant="h6">Created At:</Typography>
                </Grid>
                <Grid item sm={6}>
                    <Typography variant="h6">{intentObj.created}</Typography>
                </Grid>
            </Grid>

            <Grid container spacing={2}>
                <Grid item sm={6}>
                    <Typography variant="h6">Updated At:</Typography>
                </Grid>
                <Grid item sm={6}>
                    <Typography variant="h6">{intentObj.updated}</Typography>
                </Grid>
            </Grid>

            <Grid container spacing={2}>
                <Grid item sm={6}>
                    <Typography variant="h6">Status:</Typography>
                </Grid>
                <Grid item sm={6}>
                    <Typography variant="h6">{intentObj.status}</Typography>
                </Grid>
            </Grid>
        </Box>
    );
}

export default ViewCPSDocDetails;
