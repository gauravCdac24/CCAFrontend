const MuiInputLabel = (theme) =>{

    return{
        MuiInputLabel: {
            styleOverrides: {
              root: {
                color: theme.palette.formcolor.text,
                fontWeight: 500,
              },
            },
          },
        MuiFormLabel: {
            styleOverrides: {
              root: {
                fontWeight: 500,
                '&.Mui-focused': { color: theme.palette.mode === 'dark' ? theme.palette.formcolor.text : theme.palette.primary.main },
              },
            },
          },
    };
}

export default MuiInputLabel;
