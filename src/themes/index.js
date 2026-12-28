import React, { useMemo } from 'react';
import PropTypes from 'prop-types';

import Typography from './typography';
import Palette from './palette';
import componentsOverride from './overrides';
import notoSans from '../assets/fonts/notosans.woff2';
import notoDeva from '../assets/fonts/notodeva.woff2';

import { useSelector } from "react-redux";
import { CssBaseline, GlobalStyles, StyledEngineProvider } from '@mui/material';
import { createTheme, ThemeProvider } from '@mui/material/styles';


import { CacheProvider } from '@emotion/react';
import createCache from '@emotion/cache';
import CryptoJS from 'crypto-js';

import { setNonce } from '../store/Nonce/Reducer';
import { useDispatch } from 'react-redux';

const MyTheme = ({ children }) => {

  const colorMode = useSelector((state) => state.colorMode.themeColorMode);
  const footerColor = useSelector((state) => state.colorMode.footerColor);
  const isDarkMode = useSelector((state) => state.colorMode.isDarkMode);
  const sidebarColor = useSelector((state) => state.colorMode.sidebarColor);
  const appbarColor = useSelector((state) => state.colorMode.appbarColor);
  const increment = useSelector((state)=>state.fontSize.incdec);
  
  const themeTypography = Typography(`'Noto Sans', 'Noto Sans Devanagari', Arial, sans-serif`, increment);
  const themePalette = Palette(colorMode,footerColor,isDarkMode, sidebarColor, appbarColor);

  const dispatch = useDispatch();

  const themeOptions = useMemo(() => ({
    direction: 'ltr',
    mixins: {
      toolbar: {
        minHeight: 60,
        paddingTop: 8,
        paddingBottom: 8
      }
    },
    palette: themePalette.palette,
    shape: { borderRadius: 4 },
    typography: themeTypography,
  }), [colorMode,footerColor,isDarkMode, increment, sidebarColor, appbarColor]);

  

  const theme = useMemo(() => {
    return createTheme(themeOptions);
  }, [themeOptions, colorMode,footerColor,isDarkMode, sidebarColor, appbarColor]);


  theme.components = componentsOverride(theme);



  const nonceWordArray = CryptoJS.lib.WordArray.random(16);
  const nonce = 'jhfskljadslksjpsplkladsjlslsjl' //nonceWordArray.toString(CryptoJS.enc.Base64);

  // Create Emotion cache with nonce
  const emotionCache = createCache({
    key: 'mui',
    nonce: nonce,
    prepend: true,
  });

  const csp = `
  default-src 'self';
  script-src 'self' 'nonce-${nonce}';
  style-src 'self' 'nonce-${nonce}';
  img-src 'self' data:;
  font-src 'self' data:;
  connect-src 'self' http://10.212.168.168:7778;
  `;


  dispatch(setNonce(nonce));

  return (
    <StyledEngineProvider injectFirst>
        <CacheProvider value={emotionCache}>
          <ThemeProvider theme={theme}>
            <CssBaseline />
            <GlobalStyles
              styles={{
                '@font-face': [
                  { fontFamily: 'Noto Sans', fontWeight: '100 900', fontDisplay: 'swap', src: `url(${notoSans}) format('woff2')` },
                  { fontFamily: 'Noto Sans Devanagari', fontWeight: '100 900', fontDisplay: 'swap', src: `url(${notoDeva}) format('woff2')` },
                ],
                '.MuiTypography-root, .MuiTableCell-body': { overflowWrap: 'break-word' },
                '.MuiGrid-item > .MuiTypography-root, h1.MuiTypography-root, h2.MuiTypography-root, h3.MuiTypography-root, h4.MuiTypography-root, h5.MuiTypography-root, h6.MuiTypography-root': { overflowWrap: 'anywhere' },
                // Text boxes inside tables keep a usable width on phones; the table scrolls
                '.MuiTableCell-body .MuiTextField-root': { minWidth: '150px' },
                // Year / month / state pickers (react-multi-select-component)
                'div.rmsc': {
                  '--rmsc-main': theme.palette.primary.main,
                  '--rmsc-bg': theme.palette.formcolor.textfield,
                  '--rmsc-border': theme.palette.tablecolor.border,
                  '--rmsc-hover': theme.palette.action.hover,
                  '--rmsc-selected': theme.palette.action.selected,
                  '--rmsc-gray': theme.palette.text.secondary,
                  color: theme.palette.formcolor.text,
                },
                '.app-link': { color: theme.palette.tracker.link, textDecoration: 'underline !important', cursor: 'pointer' },
                '.req-asterisk': {
                  color: '#d32f2f',
                },
              }}
            />
            {children}
          </ThemeProvider>
      </CacheProvider>
    </StyledEngineProvider>
  );
};

MyTheme.propTypes = {
  children: PropTypes.node
};

export default MyTheme;
