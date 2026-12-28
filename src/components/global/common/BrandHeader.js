import { Box } from '@mui/material';

/** White government identity strip shared by the public and signed-in layouts. */
/** `showTitle`: the portal title in the middle. Public pages leave it out, as in Design 5; the homepage shows it in its own red title band. */
const BrandHeader = ({ showTitle = false }) => {
    return (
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
            color: '#150202',
            borderBottom: '1px solid #d6d1d1',
        }}
    >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 1.5 }, minWidth: 0 }}>
            <Box sx={{ flexShrink: 0, textAlign: 'center', fontSize: '10px', lineHeight: 1.2 }}>
                <Box component="img" src="/images/brand/emblem.jpg" alt="Emblem of India" sx={{ display: 'block', mx: 'auto', height: { xs: 38, sm: 50 } }} />
                <span lang="hi">सत्यमेव जयते</span>
            </Box>
            <Box component="img" src="/images/brand/cca.jpg" alt="CCA logo" sx={{ flexShrink: 0, height: { xs: 36, sm: 50 } }} />
            <Box sx={{ minWidth: 0, lineHeight: 1.35 }}>
                <Box lang="hi" sx={{ fontWeight: 600, fontSize: { xs: '12px', sm: '16px' } }}>प्रमाणन प्राधिकारी नियंत्रक</Box>
                <Box sx={{ color: '#a11d33', fontWeight: 700, fontSize: { xs: '15px', sm: '20px', md: '24px' }, lineHeight: 1.25 }}>Controller of Certifying Authorities</Box>
                <Box sx={{ display: { xs: 'none', sm: 'block' }, fontSize: '16px' }}>Ministry of Electronics and Information Technology, Government of India</Box>
            </Box>
        </Box>

        {showTitle && <Box
            sx={{
                gridColumn: { xs: '1 / -1', lg: 2 },
                gridRow: { xs: 2, lg: 1 },
                textAlign: 'center',
                color: '#a11d33',
                fontWeight: 700,
                lineHeight: 1.25,
                fontSize: { xs: 'min(15px, 3.4vw)', sm: '20px', md: '24px' },
                whiteSpace: { xs: 'normal', xl: 'nowrap' },
            }}
        >
            Licensing of Certifying Authorities and Dashboard for DSCs
        </Box>}

        <Box sx={{ gridColumn: { xs: 2, lg: 3 }, gridRow: 1, display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: { xs: 0.5, sm: 2 } }}>
            <Box component="img" src="/images/brand/swachh-bharat.jpg" alt="Swachh Bharat" sx={{ height: { xs: 40, sm: 64, lg: 84 } }} />
            <Box component="img" src="/images/brand/g20.jpg" alt="G20 India 2023" sx={{ height: { xs: 40, sm: 64, lg: 84 } }} />
        </Box>
    </Box>
    );
};

export default BrandHeader;
