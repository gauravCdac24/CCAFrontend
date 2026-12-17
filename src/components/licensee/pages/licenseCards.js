import { Box, Chip, LinearProgress, Typography } from '@mui/material';
import { CalendarMonthOutlined, EventBusyOutlined, TimelapseOutlined, VerifiedOutlined } from '@mui/icons-material';
import dayjs from 'dayjs';
import { timeStampToDate } from '../../global/util/TimestampConverter';

/* Shared look of the View License and Renewal License pages. */

export const cardSx = {
    border: 1,
    borderColor: 'tablecolor.border',
    borderRadius: '12px',
    backgroundColor: 'formcolor.main',
    color: 'formcolor.text',
    boxShadow: '0 2px 10px rgba(16, 42, 82, 0.06)',
    overflow: 'hidden',
};

export const iconBoxSx = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    width: 44,
    height: 44,
    borderRadius: '10px',
    backgroundColor: 'bodycolor.main',
    color: 'tracker.link',
};

const STATUS_LABELS = {
    reject_from_cca_officer: 'Rejected by CCA Officer',
    approval_from_cca_officer: 'Approved by CCA Officer',
};

// Other statuses come as "Under Review" or "cessation_form_submitted"; show both as normal text.
const statusLabel = (status) => {
    if (STATUS_LABELS[status]) return STATUS_LABELS[status];
    const text = String(status || '').replace(/_/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').trim();
    return text ? text.charAt(0).toUpperCase() + text.slice(1) : 'N/A';
};

const statusColor = (status) => {
    const text = String(status || '').toLowerCase();
    if (/reject|expired|inactive|cessace/.test(text)) return '#C62828';
    if (/^recom/.test(text)) return '#8A4B08';
    if (/^active|approv|license.?issued/.test(text)) return '#2E7D32';
    return '#8A4B08';
};

export const StatusChip = ({ status, label }) => (
    <Chip
        size="small"
        label={label || statusLabel(status)}
        sx={{ height: 'auto', py: 0.25, fontWeight: 600, color: '#FFFFFF', backgroundColor: statusColor(status), '& .MuiChip-label': { whiteSpace: 'normal' } }}
    />
);

export const LicenseDetail = ({ icon: Icon, label, children }) => (
    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
        <Box aria-hidden sx={iconBoxSx}><Icon /></Box>
        <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography component="dt" variant="body2">{label}</Typography>
            <Typography component="dd" variant="subtitle1" sx={{ m: 0, fontWeight: 700 }}>{children}</Typography>
        </Box>
    </Box>
);

/** Time left on the license, and how much of its period has passed. */
const getValidity = (issueDate, expiryDate) => {
    const issue = dayjs(issueDate);
    const expiry = dayjs(expiryDate);
    if (!issueDate || !expiryDate || !issue.isValid() || !expiry.isValid()) {
        return null;
    }
    const today = dayjs().startOf('day');
    const daysLeft = expiry.startOf('day').diff(today, 'day');
    const totalDays = Math.max(expiry.diff(issue, 'day'), 1);
    const usedPercent = Math.min(100, Math.max(0, (today.diff(issue, 'day') / totalDays) * 100));

    const count = (value, unit) => `${value} ${unit}${value === 1 ? '' : 's'}`;
    let text = 'Expired';
    if (daysLeft === 0) {
        text = 'Expires today';
    } else if (daysLeft > 0) {
        const years = expiry.startOf('day').diff(today, 'year');
        const months = expiry.startOf('day').diff(today, 'month') % 12;
        const parts = [years && count(years, 'year'), months && count(months, 'month')].filter(Boolean);
        text = parts.length > 0 ? parts.join(' ') : count(daysLeft, 'day');
    }
    return { text, usedPercent };
};

/** License serial number, dates and time left. `action` sits in the header, `children` below the dates. */
export const LicenseSummaryCard = ({ title, status, serialNo, issueDate, expiryDate, action, children }) => {
    const validity = getValidity(issueDate, expiryDate);

    return (
        <Box component="section" aria-labelledby="licenseTitle" sx={cardSx}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2, p: { xs: 2, sm: 3 }, backgroundColor: 'tablecolor.main', color: 'tablecolor.text' }}>
                <VerifiedOutlined aria-hidden sx={{ fontSize: 44 }} />
                <Box sx={{ flex: '1 1 260px', minWidth: 0 }}>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
                        <Typography component="h2" variant="h6" id="licenseTitle">{title}</Typography>
                        {status && <StatusChip status={status} />}
                    </Box>
                    <Typography sx={{ mt: 0.5, overflowWrap: 'anywhere' }}>
                        Serial Number: <strong>{serialNo || 'N/A'}</strong>
                    </Typography>
                </Box>
                {action}
            </Box>

            <Box component="dl" sx={{ m: 0, p: { xs: 2, sm: 3 }, display: 'grid', gap: 3, gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(3, minmax(0, 1fr))' } }}>
                <LicenseDetail icon={CalendarMonthOutlined} label="Issue Date">{timeStampToDate(issueDate) || 'N/A'}</LicenseDetail>
                <LicenseDetail icon={EventBusyOutlined} label="Expiry Date">{timeStampToDate(expiryDate) || 'N/A'}</LicenseDetail>
                <LicenseDetail icon={TimelapseOutlined} label="Validity Remaining">
                    {validity?.text || 'N/A'}
                    {validity && (
                        <LinearProgress
                            aria-hidden
                            variant="determinate"
                            value={100 - validity.usedPercent}
                            sx={{ mt: 1, height: 6, borderRadius: 3, backgroundColor: 'tablecolor.border', '& .MuiLinearProgress-bar': { backgroundColor: 'tracker.link' } }}
                        />
                    )}
                </LicenseDetail>
            </Box>
            {children}
        </Box>
    );
};
