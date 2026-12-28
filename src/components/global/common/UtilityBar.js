import { Box, ButtonBase, Link } from '@mui/material';
import { useDispatch } from 'react-redux';
import { decrementFontSize, incrementFontSize, resetFontSize } from '../../../store/FontSize/Reducer';

/** Thin bar above the brand header. `children` holds the display settings control. */
const UtilityBar = ({ children }) => {
    const dispatch = useDispatch();

    const textSizes = [
        { text: 'A+', label: 'Increase text size', action: incrementFontSize },
        { text: 'A', label: 'Reset text size', action: resetFontSize },
        { text: 'A-', label: 'Decrease text size', action: decrementFontSize },
    ];

    const skipToContent = (event) => {
        event.preventDefault();
        document.getElementById('main-content')?.focus();
    };

    return (
        <Box
            sx={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: { xs: 'center', sm: 'space-between' },
                alignItems: 'center',
                columnGap: 1.5,
                px: { xs: 1.5, sm: 3 },
                minHeight: 34,
                flexShrink: 0,
                backgroundColor: '#150202',
                color: '#FFFFFF',
                fontSize: '14px',
            }}
        >
            <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' }, fontWeight: 500 }}>
                <span lang="hi">भारत सरकार</span> | Government of India
            </Box>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', columnGap: 1.5 }}>
            {textSizes.map(({ text, label, action }) => (
                <ButtonBase
                    key={text}
                    aria-label={label}
                    title={label}
                    onClick={() => dispatch(action())}
                    sx={{ minWidth: 30, minHeight: 30, fontSize: '14px', borderRadius: '4px', '&:hover, &:focus-visible': { backgroundColor: 'rgba(255,255,255,0.16)' } }}
                >
                    {text}
                </ButtonBase>
            ))}
            <Link href="#main-content" onClick={skipToContent} underline="hover" sx={{ color: 'inherit', fontSize: 'inherit' }}>
                Skip to main content
            </Link>
            {children}
            </Box>
        </Box>
    );
};

export default UtilityBar;
