import { useState } from "react";
import { Button, Grid, Box, Typography } from "@mui/material";
import AuthService from "../../../../service/AuthService/AuthService";
import showAlert from "../../../global/common/MessageBox/AlertService";

const ViewCCAStaffDetails = ({ccaStaffObj, hasLogin = false}) =>{

    const [isSending, setSending] = useState(false);

    const resendUserDetails = () => {
        setSending(true);
        AuthService.resendStaffCredentials(ccaStaffObj.staffId, ccaStaffObj.emailId)
            .then((response) => {
                showAlert({
                    messageTitle: 'Resend User Details',
                    messageContent: response.data,
                    confirmText: 'Ok',
                });
            })
            .catch((err) => {
                const message = err.response?.data;
                showAlert({
                    messageTitle: 'Error',
                    messageContent: message && typeof message === 'string'
                        ? message
                        : 'Your request cannot be processed at this time. Please try again later.',
                    confirmText: 'Ok',
                });
            })
            .finally(() => setSending(false));
    };

    const confirmResend = () => {
        showAlert({
            messageTitle: 'Resend User Details',
            messageContent: `A new password will be generated and sent to ${ccaStaffObj.emailId}. The current password will stop working. Do you want to continue?`,
            confirmText: 'Yes',
            closeText: 'No',
            onConfirm: resendUserDetails,
        });
    };

    return(
        <>
        <Box sx={{width: '565px', maxWidth: '100%'}}>

            <Grid container spacing={2}>
                <Grid item sm={6}>
                    <Typography variant="h6" color="primary.tabletext">Name:</Typography> 
                </Grid>
                <Grid item sm={6}>
                    <Typography variant="h6">{ccaStaffObj.salutation}{" "}{ccaStaffObj.firstName}{" "}{ccaStaffObj.middleName}{" "}{ccaStaffObj.lastName}</Typography>
                </Grid>
            </Grid>

            <Grid container spacing={2}>
                <Grid item sm={6}>
                    <Typography variant="h6" color="primary.tabletext">Designation:</Typography> 
                </Grid>
                <Grid item sm={6}>
                    <Typography variant="h6">{ccaStaffObj.designation}</Typography>
                </Grid>
            </Grid>

            <Grid container spacing={2}>
                <Grid item sm={6}>
                    <Typography variant="h6" color="primary.tabletext">Email Id:</Typography> 
                </Grid>
                <Grid item sm={6}>
                    <Typography variant="h6">{ccaStaffObj.emailId}</Typography>
                </Grid>
            </Grid>

            <Grid container spacing={2}>
                <Grid item sm={6}>
                    <Typography variant="h6" color="primary.tabletext">Mobile Number:</Typography> 
                </Grid>
                <Grid item sm={6}>
                    <Typography variant="h6">{ccaStaffObj.mobileNo}</Typography>
                </Grid>
            </Grid>

            {hasLogin && (
                <Box sx={{ mt: 2, textAlign: 'center' }}>
                    <Button variant="contained" onClick={confirmResend} disabled={isSending}>
                        {isSending ? 'Sending...' : 'Resend User Details'}
                    </Button>
                </Box>
            )}
        </Box>
        
        </>
    )


}

export default ViewCCAStaffDetails;