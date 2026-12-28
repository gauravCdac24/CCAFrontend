import React, { useState } from 'react';
import { Box, Button, Chip, Grid, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import AuthService from '../../../../service/AuthService/AuthService';
import showAlert from '../../../global/common/MessageBox/AlertService';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// yyyy-MM-dd to dd-MMM-yyyy, as in the list
const formatDate = (date) => {
  const [year, month, day] = (date || '').split('-');
  return day ? `${day}-${MONTHS[Number(month) - 1]}-${year}` : date;
};

const capitalize = (text) => (text ? text.charAt(0).toUpperCase() + text.slice(1) : text);

const Section = ({ title, children }) => (
  <Paper variant="outlined" sx={{ p: 2, mt: 2, borderRadius: 2 }}>
    <Typography component="h3" sx={{ fontSize: '1rem', fontWeight: 'bold', mb: 1.5 }} color="primary.tabletext">{title}</Typography>
    {children}
  </Paper>
);

const Detail = ({ label, value }) => (
  <Grid item xs={12} sm={6} md={3}>
    <Typography sx={{ fontSize: '0.8rem' }} color="text.secondary">{label}</Typography>
    <Typography sx={{ fontSize: '0.95rem', fontWeight: 600, overflowWrap: 'anywhere' }}>{value || '-'}</Typography>
  </Grid>
);

const DetailTable = ({ headers, rows, emptyText }) => (
  <TableContainer>
    <Table size="small">
      <TableHead>
        <TableRow sx={{ backgroundColor: 'tablecolor.main', color: 'tablecolor.text' }}>
          {headers.map((header) => <TableCell key={header} sx={{ fontWeight: 'bold' }}>{header}</TableCell>)}
        </TableRow>
      </TableHead>
      <TableBody>
        {rows.length === 0 && (
          <TableRow><TableCell colSpan={headers.length} align="center">{emptyText}</TableCell></TableRow>
        )}
        {rows.map((row, index) => (
          <TableRow key={index}>
            {row.map((cell, column) => <TableCell key={headers[column]} sx={{ overflowWrap: 'anywhere' }}>{cell || '-'}</TableCell>)}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </TableContainer>
);

const AuditAgencyView = ({ auditAgency }) => {
  const [isSending, setSending] = useState(false);
  const isActive = auditAgency.status === 'Active';
  const contacts = auditAgency.phoneRecord || [];
  const emails = auditAgency.emailId || [];
  const auditors = auditAgency.auditors || [];

  const sendLoginDetails = () => {
    setSending(true);
    AuthService.resendAuditAgencyCredentials(auditAgency.auditAgencyId)
      .then((response) => {
        showAlert({
          messageTitle: 'User Login Details',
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

  const confirmSend = () => {
    showAlert({
      messageTitle: 'Send User Login Details',
      messageContent: `A new password will be generated and sent to the registered login email ID of ${auditAgency.auditAgencyName}. The current password will stop working. Do you want to continue?`,
      confirmText: 'Yes',
      closeText: 'No',
      onConfirm: sendLoginDetails,
    });
  };

  return (
    <Box sx={{ py: 1 }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
          <Typography component="h2" sx={{ fontSize: '1.25rem', fontWeight: 'bold', overflowWrap: 'anywhere' }} color="primary.tabletext">
            {auditAgency.auditAgencyName}
          </Typography>
          <Chip size="small" label={auditAgency.status || '-'} color={isActive ? 'success' : 'default'} />
        </Box>
        <Box sx={{ textAlign: { sm: 'right' } }}>
          <Button variant="contained" startIcon={<SendIcon />} onClick={confirmSend} disabled={isSending || !isActive}>
            {isSending ? 'Sending...' : 'Send User Login Details'}
          </Button>
          {!isActive && (
            <Typography sx={{ fontSize: '0.8rem', mt: 0.5 }} color="text.secondary">Activate the agency to send its login details.</Typography>
          )}
        </Box>
      </Box>

      <Section title="1. Basic Details">
        <Grid container spacing={2}>
          <Detail label="Effective From" value={formatDate(auditAgency.effectiveFrom)} />
          <Detail label="Effective To" value={formatDate(auditAgency.effectiveTo)} />
          <Detail label="Created" value={auditAgency.created} />
          <Detail label="Updated" value={auditAgency.updated} />
        </Grid>
      </Section>

      <Section title="2. Contact Details">
        <DetailTable
          headers={['Contact Type', 'Area Code', 'Mobile Number / Telephone Number']}
          rows={contacts.map((contact) => [capitalize(contact.contactType), contact.areaCode, contact.mobile])}
          emptyText="No contact numbers added."
        />
        <Box sx={{ mt: 2 }}>
          <DetailTable
            headers={['Email Type', 'Email ID']}
            rows={emails.map((email) => [capitalize(email.emailType), email.email])}
            emptyText="No email IDs added."
          />
        </Box>
      </Section>

      <Section title="3. Address">
        <Grid container spacing={2}>
          <Detail label="Flat/Door/Block No" value={auditAgency.blockNo} />
          <Detail label="Village" value={auditAgency.village} />
          <Detail label="Road/Post Office" value={auditAgency.postOffice} />
          <Detail label="Area/Sub-Division" value={auditAgency.subDivision} />
          <Detail label="Country" value={auditAgency.country} />
          <Detail label="State/Province" value={auditAgency.state} />
          <Detail label="District" value={auditAgency.city} />
          <Detail label="Pin" value={auditAgency.pin} />
        </Grid>
      </Section>

      <Section title="4. Auditors">
        <DetailTable
          headers={['Salutation', 'First Name', 'Middle Name', 'Last Name']}
          rows={auditors.map((auditor) => [auditor.salutation, auditor.firstName, auditor.middleName, auditor.lastName])}
          emptyText="No auditors added."
        />
      </Section>
    </Box>
  );
};

export default AuditAgencyView;
