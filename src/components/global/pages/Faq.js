import { Accordion, AccordionDetails, AccordionSummary, Box } from '@mui/material';
import { ExpandMore, QuestionAnswer } from '@mui/icons-material';
import HeroBand from '../common/HeroBand';
import { meity, pagePx } from '../../../themes/meity';
import { faq } from './home/homeData';

/** Public FAQ page about the CCALMS portal. Questions grouped by topic, from homeData.faq. */
const Faq = () => (
    <>
        <HeroBand
            title="Frequently Asked Questions"
            intro="Answers about the CCALMS portal: registering your Intent, applying for a CA License, eSign, audits and monthly reporting."
            icon={QuestionAnswer}
            crumbs={[['Home', '/login'], ['Connect'], ['FAQ']]}
        />
        <Box sx={{ px: pagePx, py: { xs: 4, md: 6 }, backgroundColor: '#FFFFFF', color: meity.ink }}>
            <Box sx={{ maxWidth: 1100, display: 'grid', gap: 4 }}>
                {faq.map(({ topic, items }) => (
                    <Box component="section" key={topic} aria-labelledby={`faq-${topic}`}>
                        <Box component="h2" id={`faq-${topic}`} sx={{ m: 0, mb: 1.5, fontSize: { xs: '20px', md: '24px' }, fontWeight: 700 }}>{topic}</Box>
                        {items.map(([q, a]) => (
                            <Accordion
                                key={q}
                                disableGutters
                                elevation={0}
                                sx={{ border: `1px solid ${meity.border}`, borderBottom: 0, borderRadius: '0 !important', '&:last-of-type': { borderBottom: `1px solid ${meity.border}` }, '&::before': { display: 'none' } }}
                            >
                                <AccordionSummary expandIcon={<ExpandMore sx={{ color: meity.key }} />} sx={{ fontFamily: 'inherit', fontSize: '16px', fontWeight: 600, '& .MuiAccordionSummary-content': { fontFamily: 'inherit' } }}>
                                    {q}
                                </AccordionSummary>
                                <AccordionDetails sx={{ pt: 0, fontSize: '16px', color: meity.muted, lineHeight: 1.6 }}>{a}</AccordionDetails>
                            </Accordion>
                        ))}
                    </Box>
                ))}
            </Box>
        </Box>
    </>
);

export default Faq;
