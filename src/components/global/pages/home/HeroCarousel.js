import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Box, Button, IconButton } from '@mui/material';
import { ArrowForward, ChevronLeft, ChevronRight, Pause, PlayArrow } from '@mui/icons-material';
import { meity, pagePx } from '../../../../themes/meity';
import { homeImages, portalServices } from './homeData';
import { useReducedMotion } from './motion';
import HomepageMediaService, { homepageImageUrl } from '../../../../service/AdminService/HomepageMediaService';

const INTERVAL = 7000;

// One entry per slide. `bg` and `fg` colour the slide and the control bar under it.
const builtInSlides = [
    {
        label: 'New Controller', bg: meity.keyDark, fg: '#FFFFFF',
        title: 'Shri Inder Pal Singh Sethi has joined as Controller of Certifying Authorities (CCA) in the office of CCA, MeitY.',
        action: ['About CCA', '/about'],
        art: 'controller',
    },
    {
        label: 'CCALMS services', bg: meity.key, fg: '#FFFFFF',
        title: 'Services CCALMS provides',
        text: 'One portal for Certifying Authorities, eSign Service Providers, Audit Agencies and CCA.',
        action: ['See how to apply', '/guides/intent-registration'],
        art: 'services',
    },
];

const SIGNATURE = 'M92 352c14-34 34-76 42-66 9 12-24 78-14 78 11 0 21-49 33-47 9 2-7 42 4 42 10 0 14-32 24-31 8 1-3 29 7 30 13 1 17-51 29-49 9 2-9 47 3 48 13 1 20-27 42-31';

/** Picture on the right of a text slide. */
const SlideArt = ({ kind, fg }) => {
    const card = { p: { xs: 2, md: 3 }, borderRadius: '8px', backgroundColor: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.25)' };

    if (kind === 'controller') {
        return <Box component="img" src={homeImages.controllerPhoto} alt="Shri Inder Pal Singh Sethi being welcomed at the Office of CCA" sx={{ width: '100%', height: { xs: 'auto', md: '100%' }, maxHeight: { xs: 160, sm: 200, md: 380 }, objectFit: 'cover', objectPosition: '54% 15%', borderRadius: '8px' }} />;
    }
    if (kind === 'services') {
        return (
            <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5 }}>
                {portalServices.map(({ title, text, icon: Icon }) => (
                    <Box component="li" key={title} sx={{ ...card, p: 1.75, display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
                        <Icon aria-hidden sx={{ mt: 0.25 }} />
                        <Box>
                            <Box sx={{ fontSize: { xs: '16px', md: '20px' }, fontWeight: 500, lineHeight: 1.3 }}>{title}</Box>
                            <Box sx={{ fontSize: '14px', opacity: 0.85 }}>{text}</Box>
                        </Box>
                    </Box>
                ))}
            </Box>
        );
    }
    if (kind === 'signature') {
        return (
            <Box sx={{ ...card, display: 'grid', placeItems: 'center' }}>
                <Box component="svg" viewBox="80 270 190 100" aria-hidden sx={{ width: '100%', maxWidth: 420, '@media (prefers-reduced-motion: no-preference)': { '& path': { strokeDasharray: 1, strokeDashoffset: 1, animation: 'sign 2.4s ease forwards' } }, '@keyframes sign': { to: { strokeDashoffset: 0 } } }}>
                    <path d={SIGNATURE} pathLength="1" fill="none" stroke={fg} strokeWidth="7" strokeLinecap="round" />
                </Box>
            </Box>
        );
    }
    if (kind === 'otp') {
        return (
            <Box sx={{ ...card, backgroundColor: '#FFFFFF', border: `1px solid ${meity.border}`, maxWidth: 420, mx: 'auto' }} aria-hidden>
                <Box sx={{ fontSize: '20px', fontWeight: 600, mb: 2 }}>Enter OTP to sign</Box>
                <Box sx={{ display: 'flex', gap: 1 }}>
                    {['4', '0', '7', '2', '', ''].map((d, i) => (
                        <Box key={i} sx={{ width: 48, height: 56, display: 'grid', placeItems: 'center', fontSize: '24px', fontWeight: 600, borderRadius: '4px', border: `2px solid ${d ? meity.key : meity.border}` }}>{d}</Box>
                    ))}
                </Box>
            </Box>
        );
    }
    // report
    return (
        <Box sx={{ ...card, maxWidth: 440, mx: 'auto' }} aria-hidden>
            <Box sx={{ fontSize: '20px', fontWeight: 600, lineHeight: 1.35 }}>Draft Report of the Expert Committee on Post-Quantum Cryptography</Box>
            {[100, 80, 92].map((w) => <Box key={w} sx={{ height: 8, width: `${w}%`, mt: 1.5, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.3)' }} />)}
            <Box sx={{ display: 'inline-block', mt: 2.5, px: 1.5, py: 0.5, borderRadius: '4px', backgroundColor: meity.key, fontSize: '14px', fontWeight: 600 }}>Comments invited</Box>
        </Box>
    );
};

/** A banner uploaded in the Homepage Banners & Gallery master: the image fills the slide; optional caption and link. */
const ImageSlide = ({ slide, active }) => {
    const external = /^https?:\/\//.test(slide.link || '');
    const img = <Box component="img" src={slide.image} alt={slide.title} sx={{ display: 'block', width: '100%', height: '100%', objectFit: { xs: 'contain', md: 'cover' } }} />;
    return (
        <Box sx={{ position: 'relative', height: '100%' }}>
            {slide.link ? (
                <Box component="a" href={slide.link} tabIndex={active ? 0 : -1} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} sx={{ display: 'block', height: '100%' }}>
                    {img}
                </Box>
            ) : img}
            {slide.caption && (
                <Box sx={{ position: 'absolute', left: 0, right: 0, bottom: 0, px: pagePx, py: 1.5, fontSize: { xs: '14px', md: '18px' }, fontWeight: 500, color: '#FFFFFF', background: 'linear-gradient(transparent, rgba(21,2,2,0.8))', pointerEvents: 'none' }}>
                    {slide.caption}
                </Box>
            )}
        </Box>
    );
};

const HeroCarousel = () => {
    const [slides, setSlides] = useState(builtInSlides);
    useEffect(() => {
        let live = true;
        HomepageMediaService.getPublic('BANNER')
            .then(({ data }) => {
                if (live && Array.isArray(data) && data.length) {
                    setSlides(data.map((m) => ({
                        key: `m${m.mediaId}`, label: m.title, title: m.title, caption: m.caption, link: m.linkUrl,
                        image: homepageImageUrl(m.fileName), bg: meity.ink, fg: '#FFFFFF',
                    })));
                    setIndex(0);
                }
            })
            .catch(() => {});
        return () => { live = false; };
    }, []);

    const [index, setIndex] = useState(0);
    const reducedMotion = useReducedMotion();
    const [playing, setPlaying] = useState(!reducedMotion);
    const count = slides.length;

    const go = useCallback((step) => setIndex((i) => (i + step + count) % count), [count]);

    useEffect(() => {
        if (!playing) return undefined;
        const timer = setInterval(() => go(1), INTERVAL);
        return () => clearInterval(timer);
    }, [playing, go, index]);

    const current = slides[index] || slides[0];
    const control = { color: current.fg, border: `1px solid ${current.fg}55`, borderRadius: '4px' };

    return (
        <Box component="section" aria-roledescription="carousel" aria-label="Highlights" sx={{ backgroundColor: current.bg, color: current.fg, transition: 'background-color .5s' }}>
            <Box sx={{ position: 'relative', minHeight: { xs: 460, sm: 420, md: 440 } }}>
                {slides.map((slide, i) => (
                    <Box
                        key={slide.key || slide.label}
                        role="group"
                        aria-roledescription="slide"
                        aria-label={`${i + 1} of ${count}: ${slide.label}`}
                        aria-hidden={i !== index}
                        sx={{
                            position: 'absolute', inset: 0,
                            opacity: i === index ? 1 : 0,
                            visibility: i === index ? 'visible' : 'hidden',
                            transition: 'opacity .6s, visibility .6s',
                            backgroundColor: slide.bg, color: slide.fg,
                        }}
                    >
                        {slide.image ? <ImageSlide slide={slide} active={i === index} /> : (
                            <Box sx={{ height: '100%', px: pagePx, py: { xs: 3, md: 5 }, display: 'grid', alignItems: 'center', gap: { xs: 3, md: 6 }, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
                                <Box sx={{
                                    '& > *': { opacity: i === index ? 1 : 0, transform: i === index ? 'none' : 'translateY(26px)', transition: 'transform .8s cubic-bezier(.2,.8,.2,1), opacity .6s' },
                                    '& > :nth-of-type(2)': { transitionDelay: i === index ? '.1s' : '0s' },
                                    '& > :nth-of-type(3)': { transitionDelay: i === index ? '.2s' : '0s' },
                                    '@media (prefers-reduced-motion: reduce)': { '& > *': { transition: 'none' } },
                                }}>
                                    <Box component="h2" sx={{ m: 0, fontSize: { xs: '22px', md: '36px' }, fontWeight: 600, lineHeight: 1.3 }}>{slide.title}</Box>
                                    {slide.text && <Box component="p" sx={{ mt: 2, mb: 3, fontSize: '16px', maxWidth: '60ch' }}>{slide.text}</Box>}
                                    <Button
                                        component={Link}
                                        to={slide.action[1]}
                                        endIcon={<ArrowForward />}
                                        tabIndex={i === index ? 0 : -1}
                                        sx={{
                                            mt: slide.text ? 0 : 3, minHeight: 46, px: 3, fontSize: '16px',
                                            backgroundColor: slide.fg === '#FFFFFF' ? '#FFFFFF' : meity.key,
                                            color: slide.fg === '#FFFFFF' ? meity.ink : '#FFFFFF',
                                            '&:hover': { backgroundColor: slide.fg === '#FFFFFF' ? meity.tint : meity.keyDark },
                                        }}
                                    >
                                        {slide.action[0]}
                                    </Button>
                                </Box>
                                <Box sx={{
                                    display: { xs: slide.art === 'services' ? 'none' : 'block', sm: 'block' },
                                    transform: i === index ? 'none' : 'translateX(70px) scale(.94)',
                                    transition: 'transform 1.1s cubic-bezier(.2,.8,.2,1)',
                                    '@media (prefers-reduced-motion: reduce)': { transition: 'none', transform: 'none' },
                                }}>
                                    {i === index && <SlideArt kind={slide.art} fg={slide.fg} />}
                                </Box>
                            </Box>
                        )}
                    </Box>
                ))}
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: pagePx, py: 1.25, borderTop: `1px solid ${current.fg}33` }}>
                <IconButton aria-label="Previous slide" onClick={() => go(-1)} size="small" sx={control}><ChevronLeft /></IconButton>
                <IconButton aria-label={playing ? 'Pause slides' : 'Play slides'} onClick={() => setPlaying((p) => !p)} size="small" sx={control}>
                    {playing ? <Pause /> : <PlayArrow />}
                </IconButton>
                <IconButton aria-label="Next slide" onClick={() => go(1)} size="small" sx={control}><ChevronRight /></IconButton>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, ml: 1 }}>
                    {slides.map((slide, i) => (
                        <Box
                            component="button"
                            type="button"
                            key={slide.key || slide.label}
                            onClick={() => setIndex(i)}
                            aria-label={`Show slide ${i + 1}: ${slide.label}`}
                            aria-current={i === index ? 'true' : undefined}
                            sx={{
                                border: 0, cursor: 'pointer', p: 0, height: 6, borderRadius: 3,
                                width: { xs: i === index ? 28 : 12, md: i === index ? 40 : 18 },
                                backgroundColor: current.fg, opacity: i === index ? 1 : 0.35,
                                transition: 'width .3s, opacity .3s',
                            }}
                        />
                    ))}
                </Box>
                <Box sx={{ ml: 'auto', fontSize: '14px', display: { xs: 'none', sm: 'block' } }}>{current.label}</Box>
            </Box>
        </Box>
    );
};

export default HeroCarousel;
