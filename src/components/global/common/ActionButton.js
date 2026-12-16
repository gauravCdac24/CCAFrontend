import { forwardRef } from 'react';
import { Button } from '@mui/material';

// Darker than the theme shades so small white text stays readable.
const COLORS = {
    success: { color: '#FFFFFF', backgroundColor: '#2E7D32', '&:hover': { backgroundColor: '#1B5E20' } },
    info: { color: '#FFFFFF', backgroundColor: '#0277BD', '&:hover': { backgroundColor: '#01579B' } },
    error: { color: '#FFFFFF', backgroundColor: '#C62828', '&:hover': { backgroundColor: '#8E0000' } },
};

/**
 * Small text button for row and record actions (View, Edit, Delete, ...).
 * The label is the visible text, so no icon or tooltip is needed.
 */
const ActionButton = forwardRef(({ label, color = 'primary', sx, ...props }, ref) => (
    <Button
        ref={ref}
        size="small"
        variant="contained"
        color={color}
        sx={{
            m: '2px',
            px: 1,
            py: 0.25,
            minWidth: 0,
            fontSize: '0.75rem',
            lineHeight: 1.4,
            textTransform: 'none',
            whiteSpace: 'normal',
            overflowWrap: 'normal',
            ...COLORS[color],
            ...sx,
        }}
        {...props}
    >
        {label}
    </Button>
));

ActionButton.displayName = 'ActionButton';

export default ActionButton;
