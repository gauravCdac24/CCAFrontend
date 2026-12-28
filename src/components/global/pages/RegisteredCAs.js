import { useEffect, useMemo, useState } from 'react';
import { Alert, Box, ButtonBase } from '@mui/material';
import dayjs from 'dayjs';
import { WorkspacePremium } from '@mui/icons-material';
import LicenseIssuanceService from '../../../service/LicenseIssuanceService/LicenseIssuanceService';
import CustomTable from '../util/CustomTable';
import HeroBand from '../common/HeroBand';
import { meity, pagePx } from '../../../themes/meity';

const YEAR_MONTHS = 12;
const BAR_MONTHS = 60; // a full bar means five years or more left

const initials = (name) => name.split(/\s+/).filter((w) => /^[A-Za-z]/.test(w)).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '-';

/** "1 year 6 months" from a number of months. */
const timeLeft = (months) => {
    if (months < 0) return 'Expired';
    if (months === 0) return 'Under a month';
    const y = Math.floor(months / 12);
    const m = months % 12;
    return [y && `${y} year${y > 1 ? 's' : ''}`, m && `${m} month${m > 1 ? 's' : ''}`].filter(Boolean).join(' ');
};

const columns = [
    { field: 'id', headerName: 'S. No.', width: 80, flex: 0.4 },
    {
        field: 'caName', headerName: 'Name of the CA', width: 260, flex: 2,
        renderCell: ({ row }) => (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box aria-hidden sx={{ width: 34, height: 34, flexShrink: 0, display: 'grid', placeItems: 'center', borderRadius: '50%', fontSize: '12px', fontWeight: 700, backgroundColor: row.id % 2 ? meity.linen : meity.tint, color: meity.ink }}>
                    {initials(row.caName)}
                </Box>
                <Box component="span" sx={{ fontWeight: 600 }}>{row.caName}</Box>
            </Box>
        ),
    },
    { field: 'expiryDate', headerName: 'License Expiry Date', width: 170, sortComparator: (a, b, p1, p2) => (p1.api.getRow(p1.id).months ?? 0) - (p2.api.getRow(p2.id).months ?? 0) },
    {
        field: 'months', headerName: 'Validity left', width: 260, flex: 1.5,
        valueFormatter: (value) => (value == null ? '-' : timeLeft(value)),
        renderCell: ({ row }) => {
            if (row.months == null) return '-';
            const soon = row.months < YEAR_MONTHS;
            const filled = Math.max(4, Math.min(100, (row.months / BAR_MONTHS) * 100));
            return (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                    <Box aria-hidden sx={{ flex: '1 1 120px', maxWidth: 160, height: 8, backgroundColor: meity.border }}>
                        <Box sx={{ width: `${filled}%`, height: '100%', backgroundColor: soon ? meity.grey : meity.key }} />
                    </Box>
                    <Box component="span" sx={soon ? { px: 1, py: 0.25, borderRadius: '2px', fontWeight: 700, backgroundColor: meity.tint, color: meity.keyDark } : undefined}>
                        {timeLeft(row.months)}
                    </Box>
                </Box>
            );
        },
    },
];

const Stat = ({ value, label, tone }) => (
    <Box sx={{ minWidth: 200, px: 2.5, py: 2, backgroundColor: tone, color: meity.ink }}>
        <Box sx={{ fontSize: '32px', fontWeight: 600, lineHeight: 1.1 }}>{value}</Box>
        <Box sx={{ fontSize: '15px' }}>{label}</Box>
    </Box>
);

/** Public list of the CAs registered in the portal (Design 5). */
const RegisteredCAs = () => {
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(true);
    const [failed, setFailed] = useState(false);
    const [expiringOnly, setExpiringOnly] = useState(false);

    useEffect(() => {
        LicenseIssuanceService.getPublicRegisteredCAs()
            .then(({ data }) => {
                const today = dayjs();
                setRows((Array.isArray(data) ? data : []).map(({ caName, expiryDate }, index) => {
                    const expiry = expiryDate ? dayjs(Number.isNaN(Number(expiryDate)) ? expiryDate : Number(expiryDate)) : null;
                    const valid = expiry?.isValid();
                    return {
                        id: index + 1,
                        caName: caName || '-',
                        expiryDate: valid ? expiry.format('DD-MMM-YYYY') : '-',
                        months: valid ? expiry.diff(today, 'month') : null,
                    };
                }));
            })
            .catch(() => setFailed(true))
            .finally(() => setLoading(false));
    }, []);

    const expiring = useMemo(() => rows.filter((r) => r.months != null && r.months < YEAR_MONTHS), [rows]);
    const shown = expiringOnly ? expiring : rows;

    const chip = (on) => ({
        px: 2, py: 1, borderRadius: '4px', fontSize: '15px', fontWeight: 600,
        backgroundColor: on ? meity.key : meity.linen, color: on ? '#FFFFFF' : meity.ink,
        '&:hover': { backgroundColor: on ? meity.keyDark : meity.border },
    });

    return (
        <>
            <HeroBand title="Registered CAs" intro="List of all Registered Certifying Authorities" icon={WorkspacePremium} crumbs={[['Home', '/login'], ['Registered CAs']]} />
            <Box sx={{ px: pagePx, py: { xs: 3, md: 5 }, backgroundColor: '#FFFFFF' }}>
                {failed ? (
                    <Alert severity="error">The list of registered CAs could not be loaded. Please try again later.</Alert>
                ) : (
                    <>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 3 }}>
                            <Stat value={loading ? '–' : rows.length} label="registered CAs" tone={meity.linen} />
                            <Stat value={loading ? '–' : expiring.length} label="expiring within 12 months" tone={meity.tint} />
                        </Box>
                        <Box role="group" aria-label="Show" sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                            <ButtonBase aria-pressed={!expiringOnly} onClick={() => setExpiringOnly(false)} sx={chip(!expiringOnly)}>All</ButtonBase>
                            <ButtonBase aria-pressed={expiringOnly} onClick={() => setExpiringOnly(true)} sx={chip(expiringOnly)}>Expiring within 12 months</ButtonBase>
                        </Box>
                        <CustomTable customTitle="Registered CAs" columns={columns} rows={shown} loading={loading} hideColumnsForExport={['']} pageSizeOptions={[10, 25, 50, 100]} />
                    </>
                )}
            </Box>
        </>
    );
};

export default RegisteredCAs;
