import { Box, Typography } from '@mui/material';
import { Check } from '@mui/icons-material';

const phaseId = (index) => `phase-${index + 1}`;

/**
 * Steps grouped into phases: a phase bar that links to each phase, then a vertical timeline.
 * With `currentStep` (1-based) earlier steps are ticked and that step is highlighted; a number past the
 * last step means everything is done. Without it no progress is shown.
 */
const PhasedTimeline = ({ phases, currentStep }) => {
    const firstSteps = phases.map((_, index) => 1 + phases.slice(0, index).reduce((total, phase) => total + phase.steps.length, 0));
    const lastStep = phases.reduce((total, phase) => total + phase.steps.length, 0);
    const range = (index) => `Steps ${firstSteps[index]}–${firstSteps[index] + phases[index].steps.length - 1}`;

    return (
        <>
            <Box component="nav" aria-label="Phases">
                <Box
                    component="ol"
                    sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', rowGap: 2, gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', md: `repeat(${phases.length}, minmax(0, 1fr))` } }}
                >
                    {phases.map(({ name }, index) => (
                        <Box
                            component="li"
                            key={name}
                            sx={{
                                position: 'relative',
                                // Line joining this phase to the next one
                                '&:not(:last-of-type)::after': {
                                    content: '""', display: { xs: 'none', md: 'block' }, position: 'absolute', top: 23, height: 2,
                                    left: 'calc(50% + 32px)', right: 'calc(-50% + 32px)', backgroundColor: 'primary.main',
                                },
                            }}
                        >
                            <Box
                                component="a"
                                href={`#${phaseId(index)}`}
                                sx={{
                                    display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', px: 1,
                                    color: 'inherit', textDecoration: 'none', '&:hover .phase-name, &:focus-visible .phase-name': { textDecoration: 'underline' },
                                }}
                            >
                                <Box aria-hidden sx={{ display: 'grid', placeContent: 'center', width: 48, height: 48, mb: 1, borderRadius: '50%', fontSize: '20px', fontWeight: 700, backgroundColor: 'primary.main', color: 'primary.text' }}>
                                    {currentStep >= firstSteps[index] + phases[index].steps.length ? <Check /> : index + 1}
                                </Box>
                                <Box className="phase-name" sx={{ fontWeight: 700, color: 'tracker.link' }}>{name}</Box>
                                <Box sx={{ fontSize: '13px' }}>{range(index)}</Box>
                            </Box>
                        </Box>
                    ))}
                </Box>
            </Box>

            {phases.map(({ name, summary, steps }, index) => (
                <Box
                    component="section"
                    key={name}
                    id={phaseId(index)}
                    aria-labelledby={`${phaseId(index)}-title`}
                    sx={{
                        display: 'grid', gap: { xs: 2, md: 5 }, mt: 4, pt: 4, borderTop: 1, borderColor: 'tablecolor.border', scrollMarginTop: 8,
                        gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '260px minmax(0, 1fr)' },
                    }}
                >
                    <Box sx={{ alignSelf: 'start', position: { md: 'sticky' }, top: 24 }}>
                        <Box sx={{ fontSize: '13px', fontWeight: 600 }}>Phase {index + 1} of {phases.length}</Box>
                        <Typography component="h2" variant="h6" id={`${phaseId(index)}-title`} sx={{ my: 0.5, fontWeight: 700, color: 'tracker.link' }}>{name}</Typography>
                        <Typography variant="body1" sx={{ fontSize: '14px !important' }}>{summary}</Typography>
                    </Box>

                    <Box component="ol" start={firstSteps[index]} sx={{ listStyle: 'none', m: 0, p: 0 }}>
                        {steps.map(([Icon, title, text, actor], stepIndex) => {
                            const number = firstSteps[index] + stepIndex;
                            const done = number < currentStep;
                            const current = number === currentStep;
                            const final = number === lastStep;
                            const filled = currentStep ? done || current : final;
                            const emphasised = currentStep ? current : final;
                            return (
                                <Box
                                    component="li"
                                    key={title}
                                    aria-current={current ? 'step' : undefined}
                                    sx={{
                                        position: 'relative', display: 'flex', gap: 2, pb: 2.5, breakInside: 'avoid',
                                        '&:last-of-type': { pb: 0 },
                                        '&:not(:last-of-type)::before': {
                                            content: '""', position: 'absolute', left: 19, top: 40, bottom: 0, width: 2, backgroundColor: 'primary.main', opacity: 0.35,
                                        },
                                    }}
                                >
                                    <Box
                                        sx={{
                                            flexShrink: 0, display: 'grid', placeContent: 'center', width: 40, height: 40, borderRadius: '50%', fontWeight: 700,
                                            border: 2, borderColor: done ? 'success.main' : 'primary.main',
                                            backgroundColor: done ? 'success.main' : filled ? 'primary.main' : 'formcolor.main',
                                            color: done ? '#FFFFFF' : filled ? 'primary.text' : 'tracker.link',
                                        }}
                                    >
                                        {done ? <Check fontSize="small" titleAccess={`Step ${number} completed`} /> : number}
                                    </Box>
                                    <Box
                                        sx={{
                                            flex: 1, minWidth: 0, px: 2, py: 1.5, border: emphasised ? 2 : 1, borderRadius: '10px', backgroundColor: 'bodycolor.main',
                                            borderColor: emphasised ? 'primary.main' : 'tablecolor.border',
                                        }}
                                    >
                                        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: 1, rowGap: 0.5, mb: 0.5 }}>
                                            <Icon aria-hidden fontSize="small" sx={{ color: 'tracker.link' }} />
                                            <Typography component="h3" variant="subtitle1" sx={{ flex: '1 1 160px', fontWeight: 700 }}>{title}</Typography>
                                            {current && <Box sx={{ px: 1.25, py: 0.25, borderRadius: '20px', fontSize: '12px', fontWeight: 700, backgroundColor: 'warning.main', color: '#000000' }}>Current step</Box>}
                                            <Box
                                                sx={{
                                                    px: 1.25, py: 0.25, border: 1, borderColor: 'primary.main', borderRadius: '20px', fontSize: '12px', fontWeight: 600,
                                                    // Steps the applicant has to act on stand out from the ones they wait for.
                                                    ...(actor.includes('Applicant')
                                                        ? { backgroundColor: 'primary.main', color: 'primary.text' }
                                                        : { color: 'tracker.link' }),
                                                }}
                                            >
                                                <Box component="span" sx={{ fontWeight: 400 }}>Action by: </Box>{actor}
                                            </Box>
                                        </Box>
                                        <Typography variant="body1" sx={{ fontSize: '14px !important', overflowWrap: 'anywhere' }}>{text}</Typography>
                                    </Box>
                                </Box>
                            );
                        })}
                    </Box>
                </Box>
            ))}
        </>
    );
};

export default PhasedTimeline;
