import {createSlice} from '@reduxjs/toolkit'

const storedColorMode = localStorage.getItem("ccaColorMode");
const initialColorMode = storedColorMode ? storedColorMode : "#092E62";

const storedFooterColor = localStorage.getItem("ccaFooterColor");
const initialFooterColor = storedFooterColor ? storedFooterColor : "#092E62";

const storedDarkMode = localStorage.getItem("ccaDarkModeColor");
const initialDarkMode = storedDarkMode ? (storedDarkMode === 'true') : false;

const storedSidebarColor = localStorage.getItem("ccaSidebarColor");
const initialSidebarColor = storedSidebarColor ? storedSidebarColor : "#092E62";

const storedAppbarColor = localStorage.getItem("ccaAppbarColor");
const initialAppbarColor = storedAppbarColor ? storedAppbarColor : "#092E62";

const colorModeSlice = createSlice({
    name: 'colorMode',
    initialState: {
        themeColorMode: initialColorMode,
        footerColor: initialFooterColor,
        isDarkMode: initialDarkMode,
        sidebarColor: initialSidebarColor,
        appbarColor: initialAppbarColor
    },
    reducers:{
        changeColorMode: (state, action) =>{
            const newColorMode = action.payload;
            localStorage.setItem("ccaColorMode", newColorMode);
            state.themeColorMode = newColorMode;
        },
        changeFooterColor: (state, action) =>{
            const newFooterColor = action.payload;
            localStorage.setItem("ccaFooterColor", newFooterColor);
            state.footerColor = newFooterColor;
        },
        changeMode: (state) =>{
            const newMode = !state.isDarkMode;
            localStorage.setItem("ccaDarkModeColor", newMode);
            state.isDarkMode = newMode;
        },
        changeSidebarColor: (state, action) =>{
            const newColorMode = action.payload;
            localStorage.setItem("ccaSidebarColor", newColorMode);
            state.sidebarColor = newColorMode;
        },
        changeAppbarColor: (state, action) =>{
            const newColorMode = action.payload;
            localStorage.setItem("ccaAppbarColor", newColorMode);
            state.appbarColor = newColorMode;
        },

    }
})

export const {changeColorMode, changeFooterColor, changeMode, changeSidebarColor, changeAppbarColor} = colorModeSlice.actions;
export default colorModeSlice.reducer;