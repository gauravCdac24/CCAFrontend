import { Box } from '@mui/material';

/** White government identity strip shared by the public and signed-in layouts. */
const BrandHeader = () => (
    <Box
        component="header"
        sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'minmax(0, 1fr) auto', lg: 'auto minmax(0, 1fr) auto', xl: 'minmax(0, 1fr) auto minmax(0, 1fr)' },
            alignItems: 'center',
            columnGap: 2,
            rowGap: 1,
            px: { xs: 1.5, sm: 3 },
            py: 1,
            flexShrink: 0,
            backgroundColor: '#FFFFFF',
            color: '#18304D',
        }}
    >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 1.5 }, minWidth: 0 }}>
            <Box sx={{ flexShrink: 0, textAlign: 'center', fontSize: '10px', lineHeight: 1.2 }}>
                <Box component="img" src="/images/brand/emblem.jpg" alt="Emblem of India" sx={{ display: 'block', mx: 'auto', height: { xs: 38, sm: 50 } }} />
                <span lang="hi">सत्यमेव जयते</span>
            </Box>
            <Box component="img" src="/images/brand/cca.jpg" alt="CCA logo" sx={{ flexShrink: 0, height: { xs: 36, sm: 50 } }} />
            <Box sx={{ minWidth: 0, lineHeight: 1.3 }}>
                <Box sx={{ color: '#B22222', fontWeight: 700, fontSize: { xs: '12px', sm: '16px' } }}>Controller of Certifying Authorities</Box>
                <Box sx={{ display: { xs: 'none', sm: 'block' }, fontSize: '13px' }}>Ministry of Electronics and Information Technology</Box>
                <Box sx={{ color: '#123568', fontWeight: 600, fontSize: { xs: '11px', sm: '14px' } }}>Government of India</Box>
            </Box>
        </Box>

        <Box
            sx={{
                gridColumn: { xs: '1 / -1', lg: 2 },
                gridRow: { xs: 2, lg: 1 },
                textAlign: 'center',
                color: '#C62828',
                fontWeight: 700,
                lineHeight: 1.25,
                whiteSpace: 'nowrap',
                fontSize: { xs: 'min(14px, 3.2vw)', sm: '18px', lg: '16px', xl: 'clamp(20px, 1.2vw, 22px)' },
            }}
        >
            Licensing of Certifying Authorities and Dashboard for DSCs
        </Box>

        <Box sx={{ gridColumn: { xs: 2, lg: 3 }, gridRow: 1, display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: { xs: 0.5, sm: 2 } }}>
            <Box component="img" src="/images/brand/swachh-bharat.jpg" alt="Swachh Bharat" sx={{ height: { xs: 40, sm: 64, lg: 84 } }} />
            <Box component="img" src="/images/brand/g20.jpg" alt="G20 India 2023" sx={{ height: { xs: 40, sm: 64, lg: 84 } }} />
        </Box>
    </Box>
);

export default BrandHeader;
