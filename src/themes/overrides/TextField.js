// MeitY style fields: 4px corners, warm grey border, dark border on hover, 2px crimson border on focus.
const TextField = (theme) => {
    const dark = theme.palette.mode === 'dark';
    return {
        MuiTextField: {
            defaultProps: {
                FormHelperTextProps: {
                    style: {
                        marginLeft: '0',
                    },
                },
            },
            styleOverrides: {
                root: {
                    '& .MuiOutlinedInput-root': {
                        paddingLeft: 0,
                        backgroundColor: theme.palette.formcolor.textfield,
                        borderRadius: '4px',
                    },
                },
            },
        },
        MuiOutlinedInput: {
            styleOverrides: {
                root: {
                    borderRadius: '4px',
                    ...(!dark && {
                        '& .MuiOutlinedInput-notchedOutline': { borderColor: '#cfc8c8' },
                        '&:hover:not(.Mui-disabled):not(.Mui-error) .MuiOutlinedInput-notchedOutline': { borderColor: '#574b4b' },
                    }),
                    '&.Mui-focused:not(.Mui-error) .MuiOutlinedInput-notchedOutline': {
                        borderColor: dark ? theme.palette.tracker.link : theme.palette.primary.main,
                        borderWidth: '2px',
                    },
                    '&.Mui-disabled': { backgroundColor: dark ? 'transparent' : '#f4f2f2' },
                },
            },
        },
        MuiFormHelperText: {
            styleOverrides: {
                root: { fontSize: '13px', marginTop: '4px' },
            },
        },
        MuiCheckbox: {
            styleOverrides: {
                root: { '&.Mui-checked': { color: dark ? theme.palette.tracker.link : theme.palette.primary.main } },
            },
        },
        MuiRadio: {
            styleOverrides: {
                root: { '&.Mui-checked': { color: dark ? theme.palette.tracker.link : theme.palette.primary.main } },
            },
        },
    };
};

export default TextField;
