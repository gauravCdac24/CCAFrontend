import { Box, keyframes } from '@mui/material';
import {
    AssignmentOutlined, Check, FactCheckOutlined, HowToRegOutlined, ManageSearchOutlined, PaymentsOutlined, PolicyOutlined,
    ThumbUpOutlined, WorkspacePremiumOutlined,
} from '@mui/icons-material';
import { APPLICATION_STATUS_FLOW, getActiveStepIndex, isLicenseIssuedStatus, isWorkflowStatus } from '../../../global/util/applicationStatusFlow';

// One per stage in APPLICATION_STATUS_FLOW
const ICONS = [
    AssignmentOutlined, PaymentsOutlined, FactCheckOutlined, ManageSearchOutlined, HowToRegOutlined, PolicyOutlined, ThumbUpOutlined,
    WorkspacePremiumOutlined,
];

const pop = keyframes`from { opacity: 0; transform: scale(0.4); } 70% { transform: scale(1.12); } to { opacity: 1; transform: scale(1); }`;
const fillDown = keyframes`from { transform: scaleY(0); } to { transform: scaleY(1); }`;
const fillRight = keyframes`from { transform: scaleX(0); } to { transform: scaleX(1); }`;
const pulse = keyframes`from { opacity: 0.55; transform: scale(1); } to { opacity: 0; transform: scale(1.7); }`;
const flowDown = keyframes`from { top: 0; opacity: 1; } to { top: 100%; opacity: 0; }`;
const flowRight = keyframes`from { left: 0; opacity: 1; } to { left: 100%; opacity: 0; }`;

/** Shown without movement to anyone who has asked their device for less of it. */
export const still = { '@media (prefers-reduced-motion: reduce)': { animation: 'none' } };

const STAGE_DELAY = 0.14;

/** False for a status outside the workflow and for a rejected application, which is closed. */
export const hasStages = (status) => isWorkflowStatus(status) && !/^(application )?rejected$/i.test(String(status).trim());

/** Animated stages of getting a license: across on wide screens, down on small ones. `dates` holds a text per stage. */
const StageTracker = ({ status, dates = [] }) => {
    const issued = isLicenseIssuedStatus(status);
    const active = getActiveStepIndex(status);

    return (
        <Box component="ol" aria-label="Application progress" sx={{ listStyle: 'none', m: 0, p: 0, display: 'flex', flexDirection: { xs: 'column', md: 'row' } }}>
            {APPLICATION_STATUS_FLOW.map((stage, index) => {
                const Icon = ICONS[index];
                const done = issued || index < active;
                const current = !issued && index === active;
                const delay = `${index * STAGE_DELAY}s`;
                const colour = done ? 'success.main' : current ? 'primary.main' : 'tablecolor.border';
                return (
                    <Box
                        component="li"
                        key={stage}
                        aria-current={current ? 'step' : undefined}
                        sx={{
                            position: 'relative', flex: '1 1 0', minWidth: 0, display: 'flex', gap: { xs: 2, md: 1 },
                            flexDirection: { xs: 'row', md: 'column' }, alignItems: { xs: 'flex-start', md: 'center' },
                            pb: { xs: index === APPLICATION_STATUS_FLOW.length - 1 ? 0 : 3, md: 0 }, textAlign: { xs: 'left', md: 'center' },
                        }}
                    >
                        {index < APPLICATION_STATUS_FLOW.length - 1 && (
                            <Box
                                aria-hidden
                                sx={{
                                    position: 'absolute', borderRadius: 2, backgroundColor: 'tablecolor.border',
                                    left: { xs: 20, md: 'calc(50% + 26px)' }, right: { md: 'calc(-50% + 26px)' },
                                    top: { xs: 48, md: 21 }, bottom: { xs: 4, md: 'auto' }, width: { xs: 3, md: 'auto' }, height: { md: 3 },
                                }}
                            >
                                {done && (
                                    <Box
                                        sx={{
                                            position: 'absolute', inset: 0, borderRadius: 2, backgroundColor: 'success.main', transformOrigin: 'top left',
                                            animation: { xs: `${fillDown} 0.3s ease-out ${delay} backwards`, md: `${fillRight} 0.3s ease-out ${delay} backwards` },
                                            ...still,
                                        }}
                                    />
                                )}
                                {current && (
                                    <Box
                                        sx={{
                                            position: 'absolute', width: 9, height: 9, borderRadius: '50%', backgroundColor: 'tracker.link',
                                            left: { xs: -3, md: 0 }, top: { xs: 0, md: -3 },
                                            animation: { xs: `${flowDown} 1.8s ease-in-out infinite`, md: `${flowRight} 1.8s ease-in-out infinite` },
                                            '@media (prefers-reduced-motion: reduce)': { display: 'none' },
                                        }}
                                    />
                                )}
                            </Box>
                        )}

                        <Box sx={{ position: 'relative', flexShrink: 0, width: 44, height: 44 }}>
                            {current && (
                                <Box aria-hidden sx={{ position: 'absolute', inset: 0, borderRadius: '50%', backgroundColor: 'tracker.link', opacity: 0, animation: `${pulse} 1.8s ease-out infinite`, ...still }} />
                            )}
                            <Box
                                sx={{
                                    position: 'relative', display: 'grid', placeContent: 'center', width: 44, height: 44, borderRadius: '50%', border: 2, borderColor: current ? 'tracker.link' : colour,
                                    backgroundColor: done || current ? colour : 'formcolor.main',
                                    color: done ? '#FFFFFF' : current ? 'primary.text' : 'formcolor.text',
                                    animation: `${pop} 0.4s ease-out ${delay} backwards`, ...still,
                                }}
                            >
                                {done ? <Check titleAccess="Completed" /> : <Icon aria-hidden fontSize="small" />}
                            </Box>
                        </Box>

                        <Box sx={{ minWidth: 0, px: { md: 0.5 }, pt: { xs: 0.25, md: 0 } }}>
                            <Box sx={{ fontSize: '13px', fontWeight: current ? 700 : 500 }}>{stage}</Box>
                            {current && <Box sx={{ fontSize: '12px', fontWeight: 700, color: 'tracker.link' }}>In progress</Box>}
                            {(done || current) && dates[index] && <Box sx={{ fontSize: '12px' }}>{dates[index]}</Box>}
                        </Box>
                    </Box>
                );
            })}
        </Box>
    );
};

export default StageTracker;
