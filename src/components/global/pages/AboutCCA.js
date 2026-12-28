import { Box, Link } from '@mui/material';
import { AccountBalance, ArrowForward } from '@mui/icons-material';
import HeroBand from '../common/HeroBand';
import { meity, pagePx } from '../../../themes/meity';
import { Reveal } from './home/motion';
import { mission, vision } from './home/homeData';

// From cca.gov.in/about.html (checked 22 December 2026)
const paragraphs = [
    'Section 3 of the Information Technology Act, 2000 gives legal sanctity to digital signatures based on asymmetric cryptosystems. Electronic documents that are digitally signed are treated on par with paper documents.',
    'The Act provides for a Controller of Certifying Authorities (CCA) to license and regulate the working of Certifying Authorities (CAs). The CAs issue Digital Signature Certificates for electronic authentication of users.',
    'The CCA has been appointed by the Central Government under section 17 of the Act. The Office of the CCA came into existence on 1 November 2000, with the aim of promoting the growth of e-Commerce and e-Governance through the wide use of digital signatures.',
    'Under section 18(b) of the Act, the CCA has set up the Root Certifying Authority of India (RCAI) to digitally sign the public keys of CAs in India. The CCA certifies the public keys of CAs using its own private key, and maintains the Repository of Digital Certificates.',
];

const facts = [
    ['1 November 2000', 'Office of the CCA came into existence'],
    ['Section 17', 'CCA appointed by the Central Government'],
    ['Section 18(b)', 'Root Certifying Authority of India (RCAI) set up'],
];

const AboutCCA = () => (
    <>
        <HeroBand
            title="About CCA"
            intro="The Controller of Certifying Authorities licenses and regulates the Certifying Authorities that issue Digital Signature Certificates in India."
            icon={AccountBalance}
            crumbs={[['Home', '/login'], ['About CCA']]}
        />
        <Box sx={{ px: pagePx, py: { xs: 4, md: 6 }, backgroundColor: '#FFFFFF', color: meity.ink, display: 'grid', gap: { xs: 4, lg: 6 }, gridTemplateColumns: { xs: '1fr', lg: '1.6fr 1fr' } }}>
            <Box>
                {paragraphs.map((p, i) => (
                    <Reveal key={p} index={i}>
                        <Box component="p" sx={{ mt: 0, mb: 2.5, fontSize: '16px', lineHeight: 1.7 }}>{p}</Box>
                    </Reveal>
                ))}
                <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, mt: 2 }}>
                    {[['Vision', vision], ['Mission', mission]].map(([h, t], i) => (
                        <Reveal key={h} index={i} sx={{ p: 3, backgroundColor: meity.tint, borderTop: `4px solid ${meity.key}` }}>
                            <Box component="h2" sx={{ m: 0, mb: 1, fontSize: '20px', fontWeight: 600, color: meity.key }}>{h}</Box>
                            <Box component="p" sx={{ m: 0, fontSize: '16px' }}>{t}</Box>
                        </Reveal>
                    ))}
                </Box>
                <Link href="https://cca.gov.in/about.html" target="_blank" rel="noopener noreferrer" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, mt: 3, fontWeight: 600 }}>
                    Read more on cca.gov.in <ArrowForward fontSize="small" aria-hidden />
                </Link>
            </Box>
            <Box component="aside" aria-label="Key facts">
                <Box component="h2" sx={{ m: 0, mb: 2, fontSize: '24px', fontWeight: 700 }}>Key facts</Box>
                <Box component="dl" sx={{ m: 0 }}>
                    {facts.map(([k, v], i) => (
                        <Reveal key={k} index={i} sx={{ py: 2, borderBottom: `1px solid ${meity.border}` }}>
                            <Box component="dt" sx={{ fontSize: '24px', fontWeight: 600, color: meity.key }}>{k}</Box>
                            <Box component="dd" sx={{ m: 0, fontSize: '16px', color: meity.muted }}>{v}</Box>
                        </Reveal>
                    ))}
                </Box>
            </Box>
        </Box>
    </>
);

export default AboutCCA;
