import { Box, Button, Link } from '@mui/material';
import { ArrowForward } from '@mui/icons-material';
import HeroBand from '../../common/HeroBand';
import { guideTabs } from './guides';
import { meity, pagePx } from '../../../../themes/meity';
import { Reveal } from '../home/motion';

/** Grey strip of links to the other guides, the current one underlined (Design 5). */
export const GuideTabs = ({ current, tabs = guideTabs, label = 'How To Apply guides' }) => (
    <Box component="nav" aria-label={label} sx={{ px: pagePx, backgroundColor: meity.linen, overflowX: 'auto' }}>
        <Box component="ul" sx={{ display: 'flex', gap: { xs: 2.5, md: 4.5 }, listStyle: 'none', m: 0, p: 0 }}>
            {tabs.map(({ path, tab }) => {
                const on = path === current;
                return (
                    <li key={path}>
                        <Link
                            href={path}
                            underline="none"
                            aria-current={on ? 'page' : undefined}
                            sx={{
                                display: 'block', py: 2, whiteSpace: 'nowrap', fontFamily: 'inherit', lineHeight: 1.5, fontSize: { xs: '15px', lg: '16px', xl: '20px' }, fontWeight: on ? 700 : 600,
                                color: on ? meity.key : meity.ink, boxShadow: on ? `inset 0 -3px 0 ${meity.key}` : 'none',
                                '&:hover': { color: meity.key },
                            }}
                        >
                            {tab}
                        </Link>
                    </li>
                );
            })}
        </Box>
    </Box>
);

/** One numbered step. The last one is dark, as the outcome. */
const StepTile = ({ number, name, text, last }) => (
    <Box sx={{
        height: '100%', p: { xs: 2.5, md: 3 }, minHeight: { md: 210 },
        backgroundColor: last ? meity.keyDark : '#FFFFFF', color: last ? '#FFFFFF' : meity.ink,
        border: `1px solid ${last ? meity.keyDark : meity.border}`, ml: '-1px',
        transition: 'transform .25s, box-shadow .25s',
        '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 10px 24px rgba(21,2,2,0.12)', position: 'relative', zIndex: 1 },
    }}>
        <Box sx={{ width: 40, height: 40, display: 'grid', placeItems: 'center', borderRadius: '50%', fontSize: '16px', fontWeight: 700, backgroundColor: last ? '#FFFFFF' : meity.key, color: last ? meity.keyDark : '#FFFFFF' }}>
            {number}
        </Box>
        <Box component="h3" sx={{ mt: 2.5, mb: 1, fontSize: '20px', fontWeight: 600, lineHeight: 1.3 }}>{name}</Box>
        <Box component="p" sx={{ m: 0, fontSize: '15px', lineHeight: 1.55, overflowWrap: 'anywhere' }}>{text}</Box>
    </Box>
);

// Who acts: Applicant solid crimson, CCA outlined, Audit Agency (and shared steps) light rose (Design 5)
const roleTag = (role) => {
    if (role === 'Applicant') return { backgroundColor: meity.key, color: '#FFFFFF', border: `1.5px solid ${meity.key}` };
    if (role === 'CCA') return { backgroundColor: '#FFFFFF', color: meity.ink, border: `1.5px solid ${meity.ink}` };
    return { backgroundColor: meity.rose, color: meity.ink, border: `1.5px solid ${meity.rose}` };
};

const RoleTag = ({ role }) => (
    <Box component="span" sx={{ display: 'inline-block', px: 1, py: 0.25, borderRadius: '2px', fontSize: '13px', fontWeight: 700, lineHeight: 1.5, ...roleTag(role) }}>{role}</Box>
);

/** Apply for CA: a legend, then each phase as a row with its steps in two columns. */
const PhasedSteps = ({ phases }) => {
    let number = 0;
    return (
        <>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, mb: 3 }}>
                <Box component="span" sx={{ fontSize: '15px', fontWeight: 600, mr: 0.5 }}>Who acts at each step:</Box>
                {['Applicant', 'CCA', 'Audit Agency'].map((r) => <RoleTag key={r} role={r} />)}
            </Box>
            {phases.map(({ name, summary, steps }, p) => (
                <Box component="section" key={name} aria-labelledby={`phase-${p}`} sx={{ display: 'grid', gap: { xs: 2, md: 4 }, gridTemplateColumns: { xs: '1fr', md: '260px 1fr', xl: '320px 1fr' }, borderTop: `2px solid ${meity.ink}`, pt: 2.5, pb: 4 }}>
                    <Reveal>
                        <Box sx={{ fontSize: '14px', fontWeight: 600 }}>Phase {p + 1} of {phases.length}</Box>
                        <Box component="h2" id={`phase-${p}`} sx={{ m: 0, my: 0.5, fontSize: '22px', fontWeight: 600, color: meity.key }}>{name}</Box>
                        <Box component="p" sx={{ m: 0, fontSize: '15px' }}>{summary}</Box>
                    </Reveal>
                    <Box component="ol" start={number + 1} sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, borderTop: `1px solid ${meity.border}`, borderLeft: `1px solid ${meity.border}` }}>
                        {steps.map(([, title, text, who], i) => {
                            number += 1;
                            return (
                                <Reveal component="li" key={title} index={i % 2} sx={{ display: 'grid', gridTemplateColumns: '40px 1fr', gap: 2, p: { xs: 2, md: 2.5 }, borderRight: `1px solid ${meity.border}`, borderBottom: `1px solid ${meity.border}`, transition: 'background-color .2s', '&:hover': { backgroundColor: '#fbf7f7' } }}>
                                    <Box sx={{ width: 36, height: 36, mt: 0.25, display: 'grid', placeItems: 'center', borderRadius: '50%', backgroundColor: meity.key, color: '#FFFFFF', fontSize: '14px', fontWeight: 700 }}>{number}</Box>
                                    <Box>
                                        <Box component="h3" sx={{ m: 0, mb: 0.5, fontSize: '18px', fontWeight: 600, lineHeight: 1.3 }}>{title}</Box>
                                        <Box component="p" sx={{ m: 0, mb: 1.25, fontSize: '14px', lineHeight: 1.55, color: meity.muted }}>{text}</Box>
                                        <RoleTag role={who} />
                                    </Box>
                                </Reveal>
                            );
                        })}
                    </Box>
                </Box>
            ))}
        </>
    );
};

/** Public "How To Apply" page. Content comes from guides.js. */
const GuidePage = ({ guide }) => {
    const { crumb, title, intro, columns, steps, phases, note, path, heroIcon, start } = guide;

    return (
        <>
            <HeroBand title={title} intro={intro} icon={heroIcon} crumbs={[['Home', '/login'], ['How To Apply'], [crumb]]} />
            <GuideTabs current={path} />

            <Box sx={{ px: pagePx, py: { xs: 4, md: 6 }, backgroundColor: '#FFFFFF', color: meity.ink }}>
                {phases ? <PhasedSteps phases={phases} /> : (
                    <Box
                        component="ol"
                        sx={{
                            listStyle: 'none', m: 0, p: 0, pl: '1px', display: 'grid', rowGap: 2,
                            gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))', md: `repeat(${Math.min(columns, 3)}, minmax(0, 1fr))`, lg: `repeat(${columns}, minmax(0, 1fr))` },
                        }}
                    >
                        {steps.map(([, name, text], index) => (
                            <Reveal component="li" key={name} index={index % columns}>
                                <StepTile number={index + 1} name={name} text={text} last={index === steps.length - 1} />
                            </Reveal>
                        ))}
                    </Box>
                )}

                <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: { xs: 2, md: 3 }, mt: 3 }}>
                    <Box sx={{ flex: '1 1 420px', p: { xs: 2, md: 2.5 }, pl: { xs: 2.5, md: 3 }, borderLeft: `4px solid ${meity.key}`, backgroundColor: meity.linen }}>
                        <Box component="h3" sx={{ m: 0, mb: 0.5, fontSize: '20px', fontWeight: 600 }}>Important Instructions</Box>
                        <Box component="p" sx={{ m: 0, fontSize: '15px' }}>{note}</Box>
                    </Box>
                    {start && <Button variant="contained" size="large" href={start[1]} endIcon={<ArrowForward />} sx={{ textTransform: "none" }}>{start[0]}</Button>}
                </Box>
            </Box>
        </>
    );
};

export default GuidePage;
