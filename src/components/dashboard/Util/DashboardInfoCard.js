import { Box, ButtonBase } from "@mui/material";
import Grid from '@mui/material/Grid2';
import { useCurrentMonth } from './useDataPeriods';

/**
 * Solid metric card shared by all role dashboards. `bgColor` is kept for older callers; every card now uses the MeitY white style.
 * `since` (dayjs) is when the counted data starts; with it the card shows the period up to this month.
 */
const DashboardInfoCard = ({
  icon: Icon,
  label,
  value,
  since,
  onClick,
}) => {
  const currentMonth = useCurrentMonth();
  return (
    <Grid size={{ xs: 12, sm: 6, md: 'grow' }} sx={{ minWidth: { md: 200 } }}>
      <Box
        component={onClick ? ButtonBase : 'div'}
        onClick={onClick}
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1,
          width: '100%',
          height: '100%',
          p: 2.5,
          borderRadius: '8px',
          textAlign: 'left',
          // MeitY style: white card, crimson top rule, ink number
          backgroundColor: 'formcolor.main',
          color: 'formcolor.text',
          border: 1,
          borderColor: 'tablecolor.border',
          borderTop: '4px solid',
          borderTopColor: (theme) => theme.palette.mode === 'dark' ? theme.palette.primary.light : '#a11d33',
          transition: 'box-shadow .2s, transform .2s',
          ...(onClick && { '&:hover, &:focus-visible': { boxShadow: '0 6px 18px rgba(21,2,2,0.12)', transform: 'translateY(-2px)' } }),
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Box sx={{ fontSize: '16px', fontWeight: 600, lineHeight: 1.3, overflowWrap: 'anywhere' }}>{label}</Box>
          <Box sx={{ mt: 0.75, fontSize: '32px', fontWeight: 600, lineHeight: 1.2, overflowWrap: 'anywhere' }}>{value ?? 0}</Box>
          {since && (
            <Box sx={{ mt: 0.5, fontSize: '12px', fontWeight: 500, lineHeight: 1.3, color: (theme) => theme.palette.mode === 'dark' ? 'inherit' : '#574b4b' }}>
              Period: {since.format('MM-YYYY')} to {currentMonth}
            </Box>
          )}
        </Box>
        <Box aria-hidden sx={{ display: 'grid', placeItems: 'center', width: 52, height: 52, borderRadius: '50%', flexShrink: 0, backgroundColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.1)' : '#f7e3e5', color: (theme) => theme.palette.mode === 'dark' ? 'inherit' : '#a11d33' }}>
          <Icon sx={{ fontSize: '28px' }} />
        </Box>
      </Box>
    </Grid>
  );
};

export default DashboardInfoCard;
