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
                justifyContent: { xs: 'center', sm: 'flex-end' },
                alignItems: 'center',
                columnGap: 1.5,
                px: { xs: 1.5, sm: 3 },
                minHeight: 34,
                flexShrink: 0,
                backgroundColor: '#E5EDF7',
                color: '#18304D',
                fontSize: '13px',
            }}
        >
            {textSizes.map(({ text, label, action }) => (
                <ButtonBase
                    key={text}
                    aria-label={label}
                    title={label}
                    onClick={() => dispatch(action())}
                    sx={{ minWidth: 30, minHeight: 30, fontSize: '13px', borderRadius: '4px', '&:hover, &:focus-visible': { backgroundColor: '#CFDDEE' } }}
                >
                    {text}
                </ButtonBase>
            ))}
            <Link href="#main-content" onClick={skipToContent} underline="hover" sx={{ color: 'inherit', fontSize: 'inherit' }}>
                Skip to main content
            </Link>
            {children}
        </Box>
    );
};

export default UtilityBar;
