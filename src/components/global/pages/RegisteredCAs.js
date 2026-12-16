import { useEffect, useState } from 'react';
import { Alert, Box, Link, Typography } from '@mui/material';
import LicenseIssuanceService from '../../../service/LicenseIssuanceService/LicenseIssuanceService';
import CustomTable from '../util/CustomTable';
import { timeStampToDate } from '../util/TimestampConverter';
import { stretchTable } from '../../../layout/MainLayout/Util/Constant';

const columns = [
    { field: 'id', headerName: 'S. No.', width: 90, flex: 0.5 },
    { field: 'caName', headerName: 'Name of the CA', width: 260, flex: 2 },
    { field: 'expiryDate', headerName: 'Licence Expiry Date', width: 180 },
];

/** Public list of the CAs registered in the portal. */
const RegisteredCAs = () => {
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(true);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        LicenseIssuanceService.getPublicRegisteredCAs()
            .then(({ data }) => setRows(data.map(({ caName, expiryDate }, index) => ({
                id: index + 1,
                caName: caName || '-',
                expiryDate: timeStampToDate(expiryDate) || '-',
            }))))
            .catch(() => setFailed(true))
            .finally(() => setLoading(false));
    }, []);

    return (
        <Box sx={{ maxWidth: 1400, mx: 'auto', px: { xs: 1.5, sm: 4 }, pt: 3, ...stretchTable }}>
            <Box component="nav" aria-label="Breadcrumb" sx={{ fontSize: '14px' }}>
                <Link href="/login" sx={{ color: 'tracker.link' }}>Home</Link> / Registered CAs
            </Box>

            <Box sx={{ maxWidth: 900, mx: 'auto', my: 3, textAlign: 'center' }}>
                <Typography component="h1" variant="h4" sx={{ color: 'tracker.link' }}>Registered CAs</Typography>
                <Box aria-hidden sx={{ width: 110, height: 4, my: 1.5, mx: 'auto', background: 'linear-gradient(to right, #FF9933 33%, #FFFFFF 33% 66%, #138808 66%)' }} />
                <Typography variant="body1">List of all Registered Certifying Authorities</Typography>
            </Box>

            {failed
                ? <Alert severity="error">The list of registered CAs could not be loaded. Please try again later.</Alert>
                : <CustomTable customTitle="Registered CAs" columns={columns} rows={rows} loading={loading} hideColumnsForExport={['']} pageSizeOptions={[10, 25, 50, 100]} />}
        </Box>
    );
};

export default RegisteredCAs;
