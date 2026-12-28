/**
 * Color intention used in theme
 * @param {JsonObject} palette, theme customization object
 */

import tinycolor from "tinycolor2";


//Basic Color Combination
const primaryColorDark =  "#574b4b";
const lightenRate = 20;
const darkenRate = 10;

//Dark Mode Color
const darkModeColor = "#191d30";


const getLightestColor = (color, lightenrate) => {
        let lightColor = tinycolor(color);

        while (lightColor.getBrightness() < lightenrate) {
            lightColor = lightColor.lighten(1);
        }

        return lightColor.toHexString();
    }


    

const Palette = (colorMode, footerColor, isDarkMode, sidebarColor, appbarColor) => ({

        

                palette: {
                        // Gives checkboxes, icons, placeholders and menus readable defaults in dark mode
                        mode: isDarkMode ? 'dark' : 'light',
                        background: {
                                default: isDarkMode ? darkModeColor : "#ebeaea",
                                paper: isDarkMode ? tinycolor(darkModeColor).lighten(4).toHexString() : "#FFFFFF",
                        },

                        primary:{
                                main: isDarkMode? tinycolor(darkModeColor).lighten(30).toHexString(): colorMode,
                                text: isDarkMode? "#FFFFFF" : tinycolor(colorMode).isLight()? "#000000" : "#FFFFFF",
                                tabletext: isDarkMode ? "#FFFFFF" : tinycolor(colorMode).darken(30).toHexString(),
                                light: isDarkMode? tinycolor(darkModeColor).lighten(50).toHexString(): tinycolor(colorMode).lighten(50).toHexString(),
                                dark: isDarkMode? tinycolor(darkModeColor).lighten(20).toHexString(): tinycolor(colorMode).darken(15).toHexString(),
                                contrastText: isDarkMode? "#FFFFFF" : tinycolor(colorMode).isLight()? "#000000" : "#FFFFFF",

                        },
                        gcolor:{
                                main: colorMode,
                                light: tinycolor(colorMode).lighten(20).toHexString()
                        },
                        
                        tablecolor:{
                                // MeitY style: light tint of the main colour with dark text
                                main: isDarkMode? tinycolor(darkModeColor).lighten(10).toHexString(): tinycolor.mix('#FFFFFF', colorMode, 13).toHexString(),
                                accent: isDarkMode? tinycolor(darkModeColor).lighten(30).toHexString(): colorMode,
                                stripe: isDarkMode? tinycolor(darkModeColor).lighten(6).toHexString(): '#faf7f7',
                                hover: isDarkMode? tinycolor(darkModeColor).lighten(12).toHexString(): tinycolor.mix('#FFFFFF', colorMode, 7).toHexString(),
                                body: isDarkMode? tinycolor(darkModeColor).lighten(4).toHexString(): "#FFFFFF",
                                bodytext: isDarkMode? "#FFFFFF": "#150202",
                                border: isDarkMode? tinycolor(darkModeColor).lighten(20).toHexString(): "#d6d1d1",
                                text: isDarkMode? "#FFFFFF": "#150202",
                                toolbar: isDarkMode? "#FFFFFF": "#150202",
                                toolbarsearch: isDarkMode? "#FFFFFF": "#000000"
                        },

                       
                        bodycolor:{
                                main: isDarkMode ? darkModeColor : "#ebeaea", 
                                text: isDarkMode? "#FFFFFF" : "#000000",
                                
                        },
                        
                        heading:{
                                main: isDarkMode ? tinycolor(darkModeColor).lighten(lightenRate).toHexString() : tinycolor(colorMode).lighten(lightenRate).toHexString(),
                                text: "#000000"
                        },
                        
                        footer:{
                                main: isDarkMode ? tinycolor(darkModeColor).lighten(4).toHexString() : footerColor,
                                text: isDarkMode? "#FFFFFF" : tinycolor(footerColor).isLight()? "#000000" : "#FFFFFF"
                        },
                        
                        sidebar:{
                                main: isDarkMode ? tinycolor(darkModeColor).lighten(4).toHexString() : sidebarColor,
                                text: isDarkMode? "#FFFFFF": tinycolor(sidebarColor).isLight()? "#000000" : "#FFFFFF"
                        },

                        
                        formcolor:{
                                main: isDarkMode ? tinycolor(darkModeColor).lighten(4).toHexString() : "#FFFFFF",
                                textfield: isDarkMode ? tinycolor(darkModeColor).lighten(10).toHexString() : "#FFFFFF",
                                text: isDarkMode ? "#FFFFFF" : "#000000"
                        },

                        dividercolor:{
                                main: isDarkMode ? tinycolor(darkModeColor).lighten(20).toHexString() : "#f9f9f9",
                        },
                        
                        appbar:{
                                main: isDarkMode ? tinycolor(darkModeColor).lighten(4).toHexString() : appbarColor,
                                text: isDarkMode? "#FFFFFF": tinycolor(appbarColor).isLight()? "#000000" : "#FFFFFF"
                        },
                        //tracker color
                        tracker:{
                                main: isDarkMode ? getLightestColor(darkModeColor, 60) : getLightestColor(appbarColor, 250),
                                text: isDarkMode? "#FFFFFF" : "#000000",
                                link: isDarkMode? "#c0c0c0" : colorMode
                        },
                        //hover color
                        hovercolor:{
                                main: isDarkMode ? "#dfdfdf" : tinycolor(colorMode).lighten(lightenRate).toHexString(),
                        },

                        settingcolor:{
                                main: isDarkMode ? tinycolor(darkModeColor).lighten(1).toHexString() : "#FFFFFF",
                                text: isDarkMode ? "#FFFFFF": "#000000" 
                        },

                        success:{

                                main: "#17603a",
                                dark: tinycolor("#17603a").darken(darkenRate).toHexString(),
                                light: tinycolor("#17603a").lighten(lightenRate).toHexString(),
                                text: "#FFFFFF"

                        },
                        error:{

                                main: "#b3261e",
                                dark: tinycolor("#b3261e").darken(darkenRate).toHexString(),
                                light: tinycolor("#b3261e").lighten(lightenRate).toHexString(),
                                text: "#FFFFFF"

                        },
                        warning:{

                                main:  "#f0ad4e",
                                dark:  tinycolor("#f0ad4e").darken(darkenRate).toHexString(),
                                light: tinycolor("#f0ad4e").lighten(lightenRate).toHexString(),
                                text: "#FFFFFF"

                        },
                        info:{

                                main: "#5bc0de",
                                dark: tinycolor("#5bc0de").darken(darkenRate).toHexString(),
                                light: tinycolor("#5bc0de").lighten(lightenRate).toHexString(),
                                text: "#FFFFFF"

                        },
                        reset:{
                                main: isDarkMode? tinycolor(primaryColorDark).lighten(10).toHexString() : primaryColorDark,
                                dark: primaryColorDark,
                                text: "#FFFFFF"
                        },
                        infobox: {
                                color1: isDarkMode ? getLightestColor(darkModeColor, 60) : '#90EE90',
                                color2: isDarkMode ? getLightestColor(darkModeColor, 60) : '#FFD580',
                                color3: isDarkMode ? getLightestColor(darkModeColor, 60) : '#F0E0F0',
                                color4: isDarkMode ? getLightestColor(darkModeColor, 60) : '#F0F8FF',
                                color5: isDarkMode ? getLightestColor(darkModeColor, 60) : '#90EE90',
                                color6: isDarkMode ? getLightestColor(darkModeColor, 60) : '#FFD580',
                                color7: isDarkMode ? getLightestColor(darkModeColor, 60) : '#FFA500',

                                text: isDarkMode? "#FFFFFF" : "#000000",
                        },
                        //solid metric cards on the dashboards (always white text)
                        statcard: {
                                color1: isDarkMode ? getLightestColor(darkModeColor, 60) : '#16804B',
                                color2: isDarkMode ? getLightestColor(darkModeColor, 60) : '#B65B15',
                                color3: isDarkMode ? getLightestColor(darkModeColor, 60) : '#7041A6',
                                color4: isDarkMode ? getLightestColor(darkModeColor, 60) : '#2166AD',
                                color5: isDarkMode ? getLightestColor(darkModeColor, 60) : '#16804B',
                                color6: isDarkMode ? getLightestColor(darkModeColor, 60) : '#B65B15',
                                color7: isDarkMode ? getLightestColor(darkModeColor, 60) : '#7041A6',
                                text: "#FFFFFF",
                        },
                        modalbody:{
                                main: isDarkMode? tinycolor(darkModeColor).lighten(35).toHexString(): "#FFFFFF",
                                text: isDarkMode? "#FFFFFF" : "#000000",
                                
                        },
                        textcolor:{
                                text: isDarkMode? "#FFFFFF" : "#000000",
                                active: isDarkMode? "#FFFFFF" : "",
                                disabled: isDarkMode? tinycolor(darkModeColor).lighten(55).toHexString() : "",
                        },
                        checkboxbg:{
                                main: isDarkMode?  tinycolor(darkModeColor).lighten(10).toHexString() : "#F8F8F8",
                        }
                        
    
                }

    });


export default Palette;
