import { Box, Button } from '@mui/material';
import { ArrowForward, CheckCircle, RadioButtonUnchecked } from '@mui/icons-material';
import HeroBand from '../../common/HeroBand';
import { meity, pagePx } from '../../../../themes/meity';
import { Reveal } from '../home/motion';

/** One list of documents: required (crimson tick) or optional (hollow circle). */
const DocList = ({ title, items, required }) => (
    <Box>
        <Box component="h3" sx={{ m: 0, mb: 1.5, fontSize: '16px', fontWeight: 700, color: required ? meity.key : meity.muted, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            {title}
        </Box>
        {items.length === 0 ? (
            <Box component="p" sx={{ m: 0, fontSize: '15px', color: meity.muted }}>None.</Box>
        ) : (
            <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gap: 1.5 }}>
                {items.map(([name, detail]) => (
                    <Box component="li" key={name} sx={{ display: 'flex', gap: 1.25, alignItems: 'flex-start' }}>
                        {required
                            ? <CheckCircle aria-hidden sx={{ color: meity.key, fontSize: 22, mt: '1px' }} />
                            : <RadioButtonUnchecked aria-hidden sx={{ color: meity.grey, fontSize: 22, mt: '1px' }} />}
                        <Box>
                            <Box sx={{ fontSize: '16px', fontWeight: 600 }}>{name}</Box>
                            {detail && <Box sx={{ fontSize: '15px', color: meity.muted, lineHeight: 1.55 }}>{detail}</Box>}
                        </Box>
                    </Box>
                ))}
            </Box>
        )}
    </Box>
);

/** Public "Documents" page: required and optional documents for one How To Apply journey. */
const DocumentsPage = ({ docs }) => {
    const { crumb, title, intro, sections, heroIcon, guide } = docs;
    return (
        <>
            <HeroBand title={title} intro={intro} icon={heroIcon} crumbs={[['Home', '/login'], ['Documents'], [crumb]]} />

            <Box sx={{ px: pagePx, py: { xs: 4, md: 6 }, backgroundColor: '#FFFFFF', color: meity.ink, display: 'grid', gap: 3 }}>
                {sections.map((section, i) => (
                    <Reveal key={section.heading} index={i % 3}>
                        <Box component="section" aria-labelledby={`doc-sec-${i}`} sx={{ border: `1px solid ${meity.border}`, borderTop: `4px solid ${meity.key}`, borderRadius: '4px', p: { xs: 2.5, md: 3.5 } }}>
                            <Box component="h2" id={`doc-sec-${i}`} sx={{ m: 0, fontSize: { xs: '20px', md: '24px' }, fontWeight: 700 }}>{section.heading}</Box>
                            {section.intro && <Box component="p" sx={{ m: 0, mt: 0.5, fontSize: '15px', color: meity.muted }}>{section.intro}</Box>}
                            <Box sx={{ mt: 2.5, display: 'grid', gap: { xs: 3, md: 5 }, gridTemplateColumns: { xs: '1fr', md: section.optional.length ? '1.4fr 1fr' : '1fr' } }}>
                                <DocList title="Required" items={section.required} required />
                                {section.optional.length > 0 && <DocList title="Optional / when applicable" items={section.optional} />}
                            </Box>
                        </Box>
                    </Reveal>
                ))}

                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
                    <Button variant="contained" size="large" href={guide} endIcon={<ArrowForward />} sx={{ textTransform: 'none' }}>See the steps</Button>
                </Box>
            </Box>
        </>
    );
};

export default DocumentsPage;
