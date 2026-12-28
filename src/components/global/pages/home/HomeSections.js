import { useEffect, useState } from 'react';
import { Box, Link, Typography } from '@mui/material';
import { ArrowForward, OpenInNew } from '@mui/icons-material';
import { meity } from '../../../../themes/meity';
import Section from './Section';
import { Reveal, useInView, useReducedMotion } from './motion';
import {
    about, mission, phases, remarks, services, vision,
} from './homeData';

const ink = (t) => (t.palette.mode === 'dark' ? 'inherit' : meity.ink);
const muted = (t) => (t.palette.mode === 'dark' ? 'inherit' : meity.muted);
const keyColour = (t) => (t.palette.mode === 'dark' ? t.palette.tracker.link : meity.key);

const card = {
    border: 1, borderColor: 'tablecolor.border', borderRadius: '8px',
    backgroundColor: 'formcolor.main', color: 'formcolor.text',
};

/** Key services: six cards beside the login form. */
export const KeyServices = () => (
    <Box component="section" id="services" aria-labelledby="services-title">
        <Typography variant="inherit" id="services-title" component="h2" sx={{ fontSize: { xs: '20px', md: '24px' }, fontWeight: 700, mb: 2.5 }}>Services on CCALMS</Typography>
        <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', xl: '1fr 1fr 1fr' } }}>
            {services.map(({ title, icon: Icon, text, href, external }, i) => (
                <Reveal component="li" key={title} index={i}>
                    <Box
                        component="a"
                        href={href}
                        {...(external && { target: '_blank', rel: 'noopener noreferrer' })}
                        sx={{
                            ...card, display: 'flex', flexDirection: 'column', gap: 1, height: '100%', p: { xs: 2, md: 2.75 }, minHeight: 172,
                            textDecoration: 'none', transition: 'border-color .2s, box-shadow .2s, transform .2s',
                            '&:hover, &:focus-visible': { borderColor: keyColour, boxShadow: '0 6px 18px rgba(21,2,2,0.10)', transform: 'translateY(-2px)' },
                            '&:hover .go': { transform: 'translateX(4px)' },
                        }}
                    >
                        <Icon aria-hidden sx={{ color: keyColour, fontSize: 32 }} />
                        <Box sx={{ fontSize: '20px', fontWeight: 500, lineHeight: 1.3, color: ink }}>{title}</Box>
                        <Box sx={{ fontSize: '14px', lineHeight: 1.5, color: muted, flexGrow: 1 }}>{text}</Box>
                        <Box className="go" sx={{ color: keyColour, transition: 'transform .2s', display: 'flex' }}>
                            {external ? <OpenInNew fontSize="small" aria-label="opens in a new tab" /> : <ArrowForward fontSize="small" aria-hidden />}
                        </Box>
                    </Box>
                </Reveal>
            ))}
        </Box>
    </Box>
);

const Quote = ({ remark, large }) => (
    <Box component={remark.direct ? 'blockquote' : 'p'} sx={{ m: 0, fontSize: large ? { xs: '20px', md: '24px' } : { xs: '16px', md: '18px', xl: '24px' }, fontWeight: 500, lineHeight: 1.3, color: ink }}>
        {remark.direct ? <>&ldquo;{remark.quote}&rdquo;</> : remark.quote}
    </Box>
);

const Byline = ({ remark }) => (
    <Box sx={{ mt: 2, fontSize: '14px', color: muted }}>
        <Box sx={{ fontSize: '16px', fontWeight: 600, color: ink }}>{remark.name}</Box>
        {remark.role}
    </Box>
);

/** Remarks from the leadership: the Prime Minister first, then the two Ministers. */
export const Remarks = () => {
    const [pm, ...ministers] = remarks;
    return (
        <Section label="Remarks from our leadership" tone="linen">
            <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' } }}>
                <Box sx={{ ...card, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 200px' }, gap: 3, alignItems: 'center', p: { xs: 2.5, md: 3.5 }, borderLeft: `4px solid ${meity.key}` }}>
                    <Box>
                        <Quote remark={pm} large />
                        <Byline remark={pm} />
                    </Box>
                    <Box component="img" src={pm.img} alt={pm.name} sx={{ width: '100%', maxWidth: 200, aspectRatio: '4 / 5', objectFit: 'cover', objectPosition: '50% 0', borderRadius: '4px', justifySelf: 'center' }} />
                </Box>
                <Box sx={{ display: 'grid', gap: 2.5 }}>
                    {ministers.map((m) => (
                        <Box key={m.name} sx={{ ...card, display: 'grid', gridTemplateColumns: { xs: '92px 1fr', md: '120px 1fr', xl: '170px 1fr' }, gap: { xs: 2, md: 3 }, p: { xs: 2, md: 2.75 } }}>
                            <Box component="img" src={m.img} alt={m.name} sx={{ width: '100%', aspectRatio: '4 / 5', objectFit: 'cover', objectPosition: '50% 0', borderRadius: '4px' }} />
                            <Box>
                                <Quote remark={m} />
                                <Byline remark={m} />
                            </Box>
                        </Box>
                    ))}
                </Box>
            </Box>
        </Section>
    );
};

/** Root CA -> licensed CAs -> DSC holders, drawn as SVG. */
const TrustTree = () => {
    const cas = [110, 300, 490, 680];
    const users = [...Array(8)].map((_, i) => 62 + i * 95);
    const curve = ([x1, y1], [x2, y2]) => `M${x1} ${y1}C${x1} ${(y1 + y2) / 2} ${x2} ${(y1 + y2) / 2} ${x2} ${y2}`;
    const links = cas.flatMap((x, i) => [curve([395, 126], [x, 232]), curve([x, 300], [users[i * 2], 418]), curve([x, 300], [users[i * 2 + 1], 418])]);
    return (
        <Box component="svg" viewBox="0 0 790 530" role="img" aria-label="The Root CA of India, run by CCA, certifies licensed CAs, and licensed CAs issue certificates to DSC holders" sx={{ width: '100%', height: 'auto', fontFamily: 'inherit', fontWeight: 600 }}>
            {links.map((d) => <path key={d} d={d} fill="none" stroke={meity.border} strokeWidth="3" />)}
            {links.map((d) => (
                <Box component="path" key={`f${d}`} d={d} fill="none" stroke={meity.key} strokeWidth="4" strokeLinecap="round"
                    sx={{ strokeDasharray: '3 17', animation: 'treeFlow 1.2s linear infinite', '@keyframes treeFlow': { to: { strokeDashoffset: -20 } }, '@media (prefers-reduced-motion: reduce)': { animation: 'none' } }} />
            ))}
            <rect x="205" y="20" width="380" height="106" rx="8" fill={meity.key} />
            <text x="395" y="66" textAnchor="middle" fill="#fff" fontSize="26">Root CA of India</text>
            <text x="395" y="98" textAnchor="middle" fill="#fff" fontSize="18" fontWeight="500">run by CCA, section 18(b)</text>
            {cas.map((x) => (
                <g key={x}>
                    <rect x={x - 80} y="232" width="160" height="68" rx="8" fill={meity.keyDark} />
                    <text x={x} y="273" textAnchor="middle" fill="#fff" fontSize="19">Licensed CA</text>
                </g>
            ))}
            {users.map((x) => (
                <g key={x}>
                    <circle cx={x} cy="446" r="28" fill={meity.linen} />
                    <circle cx={x} cy="439" r="8" fill={meity.ink} />
                    <path d={`M${x - 15} 463c1-18 29-18 30 0z`} fill={meity.ink} />
                </g>
            ))}
            <text x="395" y="514" textAnchor="middle" fontSize="20" fill="currentColor">DSC holders</text>
        </Box>
    );
};

/** About CCA, vision and mission. */
export const AboutCCA = () => (
    <Section id="about">
        <Box sx={{ display: 'grid', gap: { xs: 4, md: 6 }, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, alignItems: 'center' }}>
            <Box>
                <Typography variant="inherit" component="h2" sx={{ fontSize: { xs: '20px', md: '24px' }, fontWeight: 700, mb: 2.5 }}>CCA is the root of trust for every digital signature in India</Typography>
                {about.map((p) => <Typography variant="inherit" key={p} sx={{ mb: 1.5, fontSize: '16px' }}>{p}</Typography>)}
                <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, mt: 3 }}>
                    {[['Vision', vision], ['Mission', mission]].map(([h, t]) => (
                        <Box key={h} sx={{ p: 2.5, borderRadius: '8px', backgroundColor: (th) => (th.palette.mode === 'dark' ? 'rgba(255,255,255,0.06)' : meity.tint) }}>
                            <Typography variant="inherit" component="h3" sx={{ fontSize: '20px', fontWeight: 600, color: keyColour, mb: 0.5 }}>{h}</Typography>
                            <Typography variant="inherit" sx={{ fontSize: '16px' }}>{t}</Typography>
                        </Box>
                    ))}
                </Box>
            </Box>
            <TrustTree />
        </Box>
    </Section>
);


/** "How to Become a CA" steps. Once in view the circles fill one by one, then start again. */
export const LicenseSteps = () => {
    const [ref, inView] = useInView(0.3);
    const still = useReducedMotion();
    const [lit, setLit] = useState(0);

    useEffect(() => {
        if (still) { setLit(16); return undefined; }
        if (!inView) return undefined;
        const timer = setInterval(() => setLit((n) => (n >= 22 ? 0 : n + 1)), 260); // 16 steps, then a short hold
        return () => clearInterval(timer);
    }, [inView, still]);

    return (
        <Section id="steps" title="How to Become a CA">
            <Box ref={ref} component="ol" sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: 'repeat(4, 1fr)' } }}>
                {phases.map(({ title, from, to, text }, p) => (
                    <Reveal component="li" key={title} index={p}>
                        <Box aria-hidden sx={{ display: 'flex', mb: 2 }}>
                            {Array.from({ length: to - from + 1 }, (_, i) => {
                                const n = from + i;
                                const on = n <= lit;
                                return (
                                    <Box key={n} sx={{ flex: 1, display: 'flex', alignItems: 'center', '&::after': { content: '""', height: 3, flex: 1, backgroundColor: on ? meity.key : meity.border, transition: 'background-color .35s' } }}>
                                        <Box sx={{
                                            width: 40, height: 40, flex: 'none', display: 'grid', placeItems: 'center', borderRadius: '50%', fontSize: '14px', fontWeight: 600,
                                            border: `2.5px solid ${on ? meity.key : '#b9adad'}`, backgroundColor: on ? meity.key : '#FFFFFF', color: on ? '#FFFFFF' : meity.ink,
                                            transform: on && n === lit ? 'scale(1.12)' : 'none',
                                            transition: 'background-color .35s, border-color .35s, color .35s, transform .35s',
                                        }}>
                                            {n}
                                        </Box>
                                    </Box>
                                );
                            })}
                        </Box>
                        <Typography variant="inherit" component="h3" sx={{ fontSize: '20px', fontWeight: 600, mb: 0.5 }}>{title}</Typography>
                        <Typography variant="inherit" sx={{ fontSize: '14px', color: muted }}>Steps {from} to {to}</Typography>
                        <Typography variant="inherit" sx={{ mt: 1, fontSize: '16px' }}>{text}</Typography>
                    </Reveal>
                ))}
            </Box>
            <Link href="/guides/becoming-ca" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, mt: 3, fontWeight: 600, color: keyColour }}>
                See every step <ArrowForward fontSize="small" aria-hidden />
            </Link>
        </Section>
    );
};

/** Frequently asked questions. */
