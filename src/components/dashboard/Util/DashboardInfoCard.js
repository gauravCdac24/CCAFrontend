import { Box, ButtonBase } from "@mui/material";
import Grid from '@mui/material/Grid2';
import { useCurrentMonth } from './useDataPeriods';

/**
 * Solid metric card shared by all role dashboards. Pages pass `infobox.colorN` or `statcard.colorN`.
 * `since` (dayjs) is when the counted data starts; with it the card shows the period up to this month.
 */
const DashboardInfoCard = ({
  bgColor = 'statcard.color1',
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
          p: 2,
          borderRadius: '8px',
          textAlign: 'left',
          backgroundColor: bgColor.replace('infobox.', 'statcard.'),
          color: 'statcard.text',
          ...(onClick && { '&:hover, &:focus-visible': { filter: 'brightness(0.9)' } }),
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Box sx={{ fontSize: '14px', fontWeight: 700, lineHeight: 1.3, overflowWrap: 'anywhere' }}>{label}</Box>
          <Box sx={{ mt: 0.75, fontSize: '24px', fontWeight: 700, lineHeight: 1.2, overflowWrap: 'anywhere' }}>{value ?? 0}</Box>
          {since && (
            <Box sx={{ mt: 0.5, fontSize: '11px', fontWeight: 700, lineHeight: 1.3 }}>
              Period: {since.format('MM-YYYY')} to {currentMonth}
            </Box>
          )}
        </Box>
        <Icon aria-hidden sx={{ fontSize: '30px', flexShrink: 0 }} />
      </Box>
    </Grid>
  );
};

export default DashboardInfoCard;
