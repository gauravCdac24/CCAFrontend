import { forwardRef } from 'react';
import { Button } from '@mui/material';
import { approveButton, rejectButton } from './decisionButtonStyles';

const COLORS = {
    success: approveButton,
    info: { color: '#FFFFFF', backgroundColor: '#0277BD', '&:hover': { backgroundColor: '#01579B' } },
    error: rejectButton,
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
